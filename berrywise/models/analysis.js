'use strict';
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Analysis = sequelize.define('Analysis', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'anonymous'
    },
    query: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    inputData: {
      type: DataTypes.JSON,
      allowNull: true
    },
    results: {
      type: DataTypes.JSON,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'failed'),
      defaultValue: 'pending'
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'analyses',
    timestamps: true
  });

  return Analysis;
};
