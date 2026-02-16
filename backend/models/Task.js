const mongoose = require('mongoose');

/**
 * Schema Task avec fonctionnalités avancées MongoDB
 * - Indexes composés pour performances
 * - Méthodes statiques personnalisées
 * - Middlewares pre/post
 * - Validation custom
 */
const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est obligatoire'],
      trim: true,
      minlength: [3, 'Le titre doit contenir au moins 3 caractères'],
      maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
    },
    status: {
      type: String,
      enum: {
        values: ['todo', 'in_progress', 'done'],
        message: '{VALUE} n\'est pas un statut valide'
      },
      default: 'todo',
      index: true
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    assignedTo: {
      type: String,
      default: null
    },
    tags: [{
      type: String,
      trim: true
    }],
    estimatedTime: {
      type: Number,
      min: 0,
      default: null
    },
    createdAt: {
      type: Date,
      default: Date.now,
      immutable: true
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    completedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Index composé pour optimiser les requêtes fréquentes
taskSchema.index({ status: 1, createdAt: -1 });
taskSchema.index({ createdAt: -1 });
taskSchema.index({ updatedAt: -1 });
taskSchema.index({ assignedTo: 1, status: 1 });

// Index text pour la recherche full-text
taskSchema.index({ title: 'text', tags: 'text' });

// Virtual pour calculer le temps écoulé
taskSchema.virtual('age').get(function() {
  return Date.now() - this.createdAt;
});

// Virtual pour vérifier si la tâche est récente (moins de 10 secondes)
taskSchema.virtual('isNew').get(function() {
  return Date.now() - this.createdAt < 10000;
});

// Middleware pre-save pour mettre à jour completedAt
taskSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'done' && !this.completedAt) {
    this.completedAt = new Date();
  }
  next();
});

// Méthode statique pour récupérer les tâches après une date
taskSchema.statics.findAfterDate = function(date, limit = 20) {
  return this.find({ createdAt: { $gt: new Date(date) } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

// Méthode statique pour les statistiques
taskSchema.statics.getStatistics = async function() {
  const stats = await this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgEstimatedTime: { $avg: '$estimatedTime' }
      }
    },
    {
      $project: {
        status: '$_id',
        count: 1,
        avgEstimatedTime: { $round: ['$avgEstimatedTime', 2] },
        _id: 0
      }
    }
  ]);

  const total = await this.countDocuments();
  
  return {
    total,
    byStatus: stats,
    lastUpdate: new Date()
  };
};

// Méthode statique pour recherche avancée
taskSchema.statics.advancedSearch = function(filters = {}) {
  const query = {};
  
  if (filters.status) query.status = filters.status;
  if (filters.priority) query.priority = filters.priority;
  if (filters.assignedTo) query.assignedTo = filters.assignedTo;
  if (filters.tags && filters.tags.length > 0) {
    query.tags = { $in: filters.tags };
  }
  if (filters.search) {
    query.$text = { $search: filters.search };
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

// Méthode d'instance pour marquer comme terminée
taskSchema.methods.complete = function() {
  this.status = 'done';
  this.completedAt = new Date();
  return this.save();
};

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
