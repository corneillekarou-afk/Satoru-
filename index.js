const express = require("express");
const app = express();

app.get("/", (req, res) => {
  res.send("Satoru bot actif");
});

app.listen(3000, () => {
  console.log("Serveur web actif");
});
