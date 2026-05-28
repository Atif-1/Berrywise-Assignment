const {Sequelize, DataTypes} = require('sequelize');
const Config = require('../config/database');

const sequelize = new Sequelize(Config.database, Config.username, Config.password, {
  host: Config.host,
  dialect: Config.dialect,
   pool: {
            max: Config.pool.max,
            min: Config.pool.min,
            acquire: Config.pool.acquire,
            idle: Config.pool.idle
        },
  logging: Config.logging
});

console.log('DB_USER=', process.env.DB_USER, 'PORT=', process.env.PORT,'DB_HOST',process.env.DB_HOST);
sequelize.authenticate()
.then(() => {
    console.log('connected..')
})
.catch(err => {
    console.log('Error'+ err)
})

const db = {};
db.Sequelize = Sequelize
db.sequelize = sequelize

  db.Analysis=require("./analysis")(sequelize,DataTypes);

  db.sequelize.sync({ force: false })
  .then(() => {
        console.log('yes re-sync done!')})

module.exports = db;