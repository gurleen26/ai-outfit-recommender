// import { useState } from "react";
// import axios from "axios";
// import "./App.css";

// function App() {

//   const [file, setFile] = useState(null);
//   const [result, setResult] = useState(null);

//   const handleUpload = async () => {

//     if (!file) {
//       alert("Please select an image first");
//       return;
//     }

//     const formData = new FormData();
//     formData.append("file", file);

//     try {

//       const response = await axios.post(
//         "http://localhost:8000/analyze",
//         formData
//       );

//       setResult(response.data);

//     } catch (error) {
//       console.error(error);
//       alert("Error analyzing image");
//     }
//   };

//   return (

//     <div className="app">

//       <div className="card">

//         <h1>👕 AI Outfit Recommendation</h1>

//         <p className="subtitle">
//           Upload your outfit photo and get smart fashion suggestions
//         </p>

//         <input
//           type="file"
//           onChange={(e) => setFile(e.target.files[0])}
//         />

//         <button onClick={handleUpload}>
//           Analyze Outfit
//         </button>

//         {result && (

//           <div className="result">

//             <h2>Results</h2>

//             <p>
//               <strong>Detected Style:</strong> {result.style}
//             </p>

//             <p>
//               <strong>Detected Colors:</strong> {JSON.stringify(result.colors)}
//             </p>

//             <h3>Recommendations</h3>

//             <ul>
//               {result.recommendations.map((rec, index) => (
//                 <li key={index}>{rec}</li>
//               ))}
//             </ul>

//           </div>

//         )}

//       </div>

//     </div>

//   );
// }

// export default App;


import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(droppedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select an image first");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(
        "http://localhost:8000/analyze",
        formData
      );
      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Error analyzing image");
    } finally {
      setLoading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  return (
    <div className="app">
      <div className="animated-bg">
        <div className="gradient-sphere sphere-1"></div>
        <div className="gradient-sphere sphere-2"></div>
        <div className="gradient-sphere sphere-3"></div>
      </div>

      <div className="card glass-effect">
        <button 
          className="reset-button" 
          onClick={resetUpload}
          style={{ opacity: file || result ? 1 : 0 }}
        >
          ← New Upload
        </button>

        <h1 className="title">
          <span className="gradient-text">AI Outfit</span>
          <br />
          <span className="gradient-text-secondary">Recommendation</span>
        </h1>

        <p className="subtitle">
          Upload your outfit photo and get smart fashion suggestions
        </p>

        {!result ? (
          <>
            <div 
              className={`upload-area ${dragActive ? 'drag-active' : ''} ${preview ? 'has-preview' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                accept="image/*"
              />
              <label htmlFor="file-upload" className="upload-label">
                {preview ? (
                  <div className="preview-container">
                    <img src={preview} alt="Preview" className="image-preview" />
                    <div className="preview-overlay">
                      <span>Click or drag to change</span>
                    </div>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <div className="upload-icon">📸</div>
                    <p>Drag & drop or click to upload</p>
                    <span className="upload-hint">Supports: JPG, PNG, GIF</span>
                  </div>
                )}
              </label>
            </div>

            <button 
              className={`analyze-button ${loading ? 'loading' : ''}`} 
              onClick={handleUpload}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Analyzing...
                </>
              ) : (
                <>
                  <span className="button-icon">✨</span>
                  Analyze Outfit
                </>
              )}
            </button>
          </>
        ) : (
          <div className="result-container slide-up">
            <div className="result-header">
              <h2>Style Analysis Results</h2>
              <div className="result-badge">Complete</div>
            </div>

            <div className="result-content">
              <div className="style-chip">
                <span className="chip-label">Detected Style</span>
                <span className="chip-value">{result.style}</span>
              </div>

              <div className="color-palette">
                <span className="color-label">Color Palette</span>
                <div className="color-dots">
                  {result.colors.map((color, index) => (
                    <div 
                      key={index} 
                      className="color-dot"
                      style={{ 
                        backgroundColor: color,
                        animation: `popIn 0.3s ease ${index * 0.1}s both`
                      }}
                    >
                      <span className="color-tooltip">{color}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="recommendations-section">
                <h3>
                  <span className="section-icon">💫</span>
                  Styling Recommendations
                </h3>
                <ul className="recommendations-list">
                  {result.recommendations.map((rec, index) => (
                    <li key={index} className="recommendation-item" style={{ animationDelay: `${index * 0.1}s` }}>
                      <span className="bullet">→</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;