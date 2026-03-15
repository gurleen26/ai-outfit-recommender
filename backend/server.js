const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const fs = require("fs");
const FormData = require("form-data");

const app = express();
app.use(cors());

const upload = multer({ dest: "uploads/" });

app.post("/upload", upload.single("file"), async (req, res) => {
  try {

    const form = new FormData();
    form.append("file", fs.createReadStream(req.file.path));

    const response = await axios.post(
      "http://127.0.0.1:8000/analyze",
      form,
      { headers: form.getHeaders() }
    );

    res.json(response.data);

  } catch (error) {
    console.error(error);
    res.status(500).send("Upload failed");
  }
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});

