module.exports = {
    HOST: 'localhost',
    USER: 'root',
    PASSWORD:'',
    DB:'berrywise_db',
    dialect: 'mysql',
    port:3000,
    pool: {
        max: 30,
        min: 5,
        acquire: 60000,
        idle: 20000
    }
}