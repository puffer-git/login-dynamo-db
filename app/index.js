const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();

app.disable("etag");
app.disable("x-powered-by");

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cors());

// Routes
const routes = require("./routes");

app.use("/", routes);

app.get("/", async (req, res) => {
    res.send((+new Date()).toString());
});

exports.app = app;