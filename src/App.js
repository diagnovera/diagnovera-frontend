import React, { useState } from 'react';
import './App.css';

function App() {
  const [formData, setFormData] = useState({
    // Subjective Data
    chiefComplaint: '',
    symptoms: [],
    pastMedicalHistory: [],
    pastSurgicalHistory: [],
    familyHistory: [],
    socialHistory: [],
    medications: [],
    allergies: [],
    
    // Vitals
    vitals: {
      heartRate: '',
      bpSystolic: '',
      bpDiastolic: '',
      temperature: '',
      respiratoryRate: '',
      oxygenSaturation: '',
      painScore: ''
    },
    
    // Exam Findings
    examFindings: {
      cardiovascular: '',
      respiratory: '',
      neurological: '',
      abdominal: '',
      skin: '',
      musculoskeletal: ''
    },
    
    // Laboratory Results
    laboratory: [],
    
    // Imaging & Procedures
    imagingReports: [],
    procedures: [],
    pathology: []
  });

  const [diagnosis, setDiagnosis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Input states
  const [symptomInput, setSymptomInput] = useState('');
  const [medicationInput, setMedicationInput] = useState('');
  const [labInput, setLabInput] = useState({
    name: '',
    value: '',
    unit: '',
    referenceMin: '',
    referenceMax: '',
    isAbnormal: false
  });

  const BACKEND_URL = 'https://diagnovera-backend-3e4fqal2ka-uc.a.run.app';

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('vitals.')) {
      const vitalName = name.split('.')[1];
      setFormData({
        ...formData,
        vitals: {
          ...formData.vitals,
          [vitalName]: value
        }
      });
    } else if (name.startsWith('examFindings.')) {
      const examName = name.split('.')[1];
      setFormData({
        ...formData,
        examFindings: {
          ...formData.examFindings,
          [examName]: value
        }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleLabInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLabInput({
      ...labInput,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const addSymptom = () => {
    if (symptomInput.trim()) {
      setFormData({
        ...formData,
        symptoms: [...formData.symptoms, symptomInput.trim()]
      });
      setSymptomInput('');
    }
  };

  const addMedication = () => {
    if (medicationInput.trim()) {
      setFormData({
        ...formData,
        medications: [...formData.medications, medicationInput.trim()]
      });
      setMedicationInput('');
    }
  };

  const addLabResult = () => {
    if (labInput.name && labInput.value) {
      const newLab = {
        ...labInput,
        value: parseFloat(labInput.value),
        referenceMin: labInput.referenceMin ? parseFloat(labInput.referenceMin) : null,
        referenceMax: labInput.referenceMax ? parseFloat(labInput.referenceMax) : null
      };
      
      setFormData({
        ...formData,
        laboratory: [...formData.laboratory, newLab]
      });
      
      // Reset lab input
      setLabInput({
        name: '',
        value: '',
        unit: '',
        referenceMin: '',
        referenceMax: '',
        isAbnormal: false
      });
    }
  };

  const removeLabResult = (index) => {
    setFormData({
      ...formData,
      laboratory: formData.laboratory.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setDiagnosis(null);

    try {
      // Simplify the request for the current backend
      const simplifiedData = {
        chiefComplaint: formData.chiefComplaint,
        symptoms: formData.symptoms.join(', '),
        labs: formData.laboratory.map(lab => 
          `${lab.name}: ${lab.value} ${lab.unit} ${lab.isAbnormal ? '(Abnormal)' : ''}`
        ).join(', '),
        truthCode: ''
      };

      const response = await fetch(`${BACKEND_URL}/diagnose`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(simplifiedData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle the response format from the current backend
      const formattedData = {
        ...data,
        disease_function: data.disease_function || {
          matrix_norm: 0,
          synchronization_score: 0,
          feature_importance: {}
        },
        diagnostic_confidence: data.diagnostic_confidence || 0.5,
        disease_progression: data.disease_progression || [],
        system_info: data.system_info || data.debug_info || {}
      };
      
      setDiagnosis(formattedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>DiagnoVera AI Diagnosis System</h1>
        <p>Advanced Medical Diagnosis with Matrix-Based Disease Functions</p>
      </header>

      <main className="App-main">
        <form onSubmit={handleSubmit} className="diagnosis-form">
          {/* Subjective Data Section */}
          <div className="form-section">
            <h3>A. Subjective Data</h3>
            
            <div className="form-group">
              <label>Chief Complaint:</label>
              <textarea
                name="chiefComplaint"
                value={formData.chiefComplaint}
                onChange={handleInputChange}
                placeholder="Patient's main concern..."
                rows={3}
                required
              />
            </div>

            <div className="form-group">
              <label>Symptoms:</label>
              <div className="input-with-button">
                <input
                  type="text"
                  value={symptomInput}
                  onChange={(e) => setSymptomInput(e.target.value)}
                  placeholder="Add symptom..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
                />
                <button type="button" onClick={addSymptom}>Add</button>
              </div>
              <div className="tag-list">
                {formData.symptoms.map((symptom, index) => (
                  <span key={index} className="tag">{symptom}</span>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Medications:</label>
              <div className="input-with-button">
                <input
                  type="text"
                  value={medicationInput}
                  onChange={(e) => setMedicationInput(e.target.value)}
                  placeholder="Add medication..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMedication())}
                />
                <button type="button" onClick={addMedication}>Add</button>
              </div>
              <div className="tag-list">
                {formData.medications.map((med, index) => (
                  <span key={index} className="tag">{med}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Vitals Section */}
          <div className="form-section">
            <h3>B. Vital Signs</h3>
            <div className="vitals-grid">
              <div className="form-group">
                <label>Heart Rate (bpm):</label>
                <input
                  type="number"
                  name="vitals.heartRate"
                  value={formData.vitals.heartRate}
                  onChange={handleInputChange}
                  placeholder="60-100"
                />
              </div>
              <div className="form-group">
                <label>BP Systolic:</label>
                <input
                  type="number"
                  name="vitals.bpSystolic"
                  value={formData.vitals.bpSystolic}
                  onChange={handleInputChange}
                  placeholder="90-120"
                />
              </div>
              <div className="form-group">
                <label>BP Diastolic:</label>
                <input
                  type="number"
                  name="vitals.bpDiastolic"
                  value={formData.vitals.bpDiastolic}
                  onChange={handleInputChange}
                  placeholder="60-80"
                />
              </div>
              <div className="form-group">
                <label>Temperature (°C):</label>
                <input
                  type="number"
                  step="0.1"
                  name="vitals.temperature"
                  value={formData.vitals.temperature}
                  onChange={handleInputChange}
                  placeholder="36.5-37.5"
                />
              </div>
            </div>
          </div>

          {/* Exam Findings Section */}
          <div className="form-section">
            <h3>C. Examination Findings</h3>
            <div className="exam-grid">
              <div className="form-group">
                <label>Cardiovascular:</label>
                <textarea
                  name="examFindings.cardiovascular"
                  value={formData.examFindings.cardiovascular}
                  onChange={handleInputChange}
                  placeholder="Heart sounds, rhythm, murmurs..."
                  rows={2}
                />
              </div>
              <div className="form-group">
                <label>Respiratory:</label>
                <textarea
                  name="examFindings.respiratory"
                  value={formData.examFindings.respiratory}
                  onChange={handleInputChange}
                  placeholder="Breath sounds, respiratory effort..."
                  rows={2}
                />
              </div>
              <div className="form-group">
                <label>Neurological:</label>
                <textarea
                  name="examFindings.neurological"
                  value={formData.examFindings.neurological}
                  onChange={handleInputChange}
                  placeholder="Mental status, reflexes, motor..."
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* Laboratory Section */}
          <div className="form-section">
            <h3>D. Laboratory Results</h3>
            <div className="lab-input-section">
              <div className="lab-input-grid">
                <div className="form-group">
                  <label>Test Name:</label>
                  <input
                    type="text"
                    name="name"
                    value={labInput.name}
                    onChange={handleLabInputChange}
                    placeholder="e.g., WBC, Glucose"
                  />
                </div>
                <div className="form-group">
                  <label>Value:</label>
                  <input
                    type="number"
                    step="0.01"
                    name="value"
                    value={labInput.value}
                    onChange={handleLabInputChange}
                    placeholder="Result"
                  />
                </div>
                <div className="form-group">
                  <label>Unit:</label>
                  <input
                    type="text"
                    name="unit"
                    value={labInput.unit}
                    onChange={handleLabInputChange}
                    placeholder="mg/dL"
                  />
                </div>
                <div className="form-group">
                  <label>Ref Min:</label>
                  <input
                    type="number"
                    step="0.01"
                    name="referenceMin"
                    value={labInput.referenceMin}
                    onChange={handleLabInputChange}
                    placeholder="Min"
                  />
                </div>
                <div className="form-group">
                  <label>Ref Max:</label>
                  <input
                    type="number"
                    step="0.01"
                    name="referenceMax"
                    value={labInput.referenceMax}
                    onChange={handleLabInputChange}
                    placeholder="Max"
                  />
                </div>
                <div className="form-group checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="isAbnormal"
                      checked={labInput.isAbnormal}
                      onChange={handleLabInputChange}
                    />
                    Abnormal
                  </label>
                </div>
              </div>
              <button type="button" onClick={addLabResult} className="add-lab-button">Add Lab Result</button>
            </div>
            
            {formData.laboratory.length > 0 && (
              <div className="lab-results-list">
                <h4>Lab Results:</h4>
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Value</th>
                      <th>Unit</th>
                      <th>Reference</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {formData.laboratory.map((lab, index) => (
                      <tr key={index} className={lab.isAbnormal ? 'abnormal' : ''}>
                        <td>{lab.name}</td>
                        <td>{lab.value}</td>
                        <td>{lab.unit}</td>
                        <td>{lab.referenceMin && lab.referenceMax ? `${lab.referenceMin}-${lab.referenceMax}` : '-'}</td>
                        <td>{lab.isAbnormal ? '⚠️ Abnormal' : '✓ Normal'}</td>
                        <td>
                          <button type="button" onClick={() => removeLabResult(index)} className="remove-button">×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="submit-button">
            {loading ? 'Analyzing...' : 'Generate Diagnosis'}
          </button>
        </form>

        {error && (
          <div className="error-message">
            <h3>Error:</h3>
            <p>{error}</p>
          </div>
        )}

        {diagnosis && (
          <div className="diagnosis-results">
            <h2>AI Diagnosis Results</h2>
            
            {/* Disease Function Visualization */}
            {diagnosis.disease_function && (
              <div className="disease-function">
                <h3>Disease Function Analysis</h3>
                <div className="function-metrics">
                  <div className="metric">
                    <span className="label">Matrix Norm:</span>
                    <span className="value">{diagnosis.disease_function.matrix_norm?.toFixed(3)}</span>
                  </div>
                  <div className="metric">
                    <span className="label">Synchronization Score:</span>
                    <span className="value">{diagnosis.disease_function.synchronization_score?.toFixed(3)}</span>
                  </div>
                </div>
                <div className="feature-importance">
                  <h4>Feature Importance:</h4>
                  {diagnosis.disease_function.feature_importance && Object.entries(diagnosis.disease_function.feature_importance).map(([feature, importance]) => (
                    <div key={feature} className="importance-bar">
                      <span className="feature-name">{feature}:</span>
                      <div className="bar-container">
                        <div 
                          className="bar" 
                          style={{width: `${importance * 100}%`}}
                        ></div>
                      </div>
                      <span className="importance-value">{(importance * 100).toFixed(1)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Top Diagnoses */}
            <div className="predictions">
              <h3>Differential Diagnosis:</h3>
              {diagnosis.ai_prediction && diagnosis.ai_prediction.length > 0 ? (
                <div className="diagnosis-list">
                  {diagnosis.ai_prediction.map((pred, index) => (
                    <div key={index} className="diagnosis-item">
                      <div className="diagnosis-header">
                        <span className="rank">#{index + 1}</span>
                        <span className="code">{pred.code}</span>
                        <span className="probability">{(pred.probability * 100).toFixed(1)}%</span>
                      </div>
                      <p className="description">{pred.description || pred.details?.description}</p>
                      {pred.confidence_scores && (
                        <div className="confidence-scores">
                          <span>Matrix: {(pred.confidence_scores.matrix * 100).toFixed(1)}%</span>
                          <span>Bayesian: {(pred.confidence_scores.bayesian * 100).toFixed(1)}%</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No predictions found</p>
              )}
            </div>

            {/* Disease Progression */}
            {diagnosis.disease_progression && diagnosis.disease_progression.length > 0 && (
              <div className="progression">
                <h3>Predicted Disease Progression:</h3>
                <div className="progression-timeline">
                  {diagnosis.disease_progression.map((stage, index) => (
                    <div key={index} className="progression-stage">
                      <div className="stage-marker"></div>
                      <div className="stage-info">
                        <span className="stage-name">{stage.state}</span>
                        <span className="stage-probability">{(stage.probability * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Diagnostic Confidence */}
            <div className="diagnostic-confidence">
              <h3>Overall Diagnostic Confidence:</h3>
              <div className="confidence-meter">
                <div 
                  className="confidence-fill" 
                  style={{width: `${diagnosis.diagnostic_confidence * 100}%`}}
                ></div>
              </div>
              <span className="confidence-value">{(diagnosis.diagnostic_confidence * 100).toFixed(1)}%</span>
            </div>

            {/* System Info */}
            <div className="system-info">
              <p>Reference Library: {diagnosis.system_info?.reference_library_size || diagnosis.debug_info?.diseases_loaded} diseases</p>
              <p>Method: {diagnosis.system_info?.diagnostic_method || 'AI-Powered Diagnosis'}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;