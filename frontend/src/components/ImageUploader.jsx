import { useState } from "react";
import axios from "axios";

function ImageUploader() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState("");

  const handleUpload = async () => {
    const formData = new FormData();
    formData.append("file", image);

    const res = await axios.post("http://localhost:5000/upload", formData);
    setResult(res.data.recommendation);
  };

  return (
    <div>
      <input type="file" onChange={(e) => setImage(e.target.files[0])} />
      <br /><br />
      <button onClick={handleUpload}>Upload</button>

      {result && (
        <h3>Recommended Outfit: {result}</h3>
      )}
    </div>
  );
}

export default ImageUploader;