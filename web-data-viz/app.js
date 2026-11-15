let environmentFile = '.env';
if (process.env.NODE_ENV === 'dev') {
    environmentFile = '.env.dev';
}
console.log(environmentFile)
require("dotenv").config({ path: environmentFile });

const express = require("express");
const cors = require("cors");
const path = require("path");

const usuariosRouter = require("./src/routes/usuarios");
const perfisRouter = require("./src/routes/perfis");
const listasExerciciosRouter = require("./src/routes/listasExercicios");
const exerciciosRouter = require("./src/routes/exercicios");
const tentativasRouter = require("./src/routes/tentativas");
const dashboardRouter = require("./src/routes/dashboard");

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, "public")));

app.use("/usuarios", usuariosRouter);
app.use("/perfis", perfisRouter);
app.use("/listasExercicios", listasExerciciosRouter);
app.use("/exercicios", exerciciosRouter);
app.use("/tentativas", tentativasRouter);
app.use("/dashboard", dashboardRouter);

app.listen(process.env.APP_PORT, function () {
    console.log(`
    ##   ##  ######   #####             ####       ##     ######     ##              ##  ##    ####    ######  
    ##   ##  ##       ##  ##            ## ##     ####      ##      ####             ##  ##     ##         ##  
    ##   ##  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##        ##   
    ## # ##  ####     #####    ######   ##  ##   ######     ##     ######   ######   ##  ##     ##       ##    
    #######  ##       ##  ##            ##  ##   ##  ##     ##     ##  ##            ##  ##     ##      ##     
    ### ###  ##       ##  ##            ## ##    ##  ##     ##     ##  ##             ####      ##     ##      
    ##   ##  ######   #####             ####     ##  ##     ##     ##  ##              ##      ####    ######  
    \n\n\n
    Chess Life running at http://${process.env.APP_HOST}:${process.env.APP_PORT} (${process.env.AMBIENTE_PROCESSO}, reading ${environmentFile})`);
});
