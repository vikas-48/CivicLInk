import React, { useState, useContext, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import API from '../api/api.jsx';
import { AuthContext } from '../context/AuthContext.jsx';
import { Bot, Mic, Square, Send, Loader2, UploadCloud, CheckCircle, XCircle, Info } from 'lucide-react';
import Chatbot from '../components/Chatbot.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import './UserDashboard.css';

export default function UserDashboard() {
  const { user } = useContext(AuthContext);
  const location = useLocation();
  
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState('');
  const [audioBlob, setAudioBlob] = useState(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const fileInputRef = useRef(null);

  const selectedCategory = location.state?.selectedCategory || 'OTHER';

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true); setAudioURL(''); setAudioBlob(null);
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks = [];
      mediaRecorder.ondataavailable = event => audioChunks.push(event.data);
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        setAudioURL(URL.createObjectURL(audioBlob));
        setAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setMessage({ text: "Microphone access was denied. Please enable it in your browser settings.", type: 'error' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranscription = async () => {
    if (!audioBlob) return;
    setIsTranscribing(true);
    setMessage({ text: 'Transcribing audio...', type: 'info' });
    const formData = new FormData();
    formData.append('audio', audioBlob, 'civic-issue-recording.webm');
    try {
      const res = await API.post('/audio/transcribe', formData);
      setDescription(res.data.transcription);
      setMessage({ text: 'Transcription successful!', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    } catch (error) {
      setMessage({ text: 'Transcription failed. Please try again.', type: 'error' });
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleReportIssue = async (e) => {
    e.preventDefault();
    if (!description || !imageFile) {
      setMessage({ text: 'A description and an image file are required.', type: 'error' });
      return;
    }
    setMessage({ text: 'Submitting your report...', type: 'info' });
    const formData = new FormData();
    try {
      const userLocation = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          err => reject(err)
        );
      });
      formData.append('description', description);
      formData.append('lat', userLocation.lat);
      formData.append('lng', userLocation.lng);
      formData.append('image', imageFile);
      
      await API.post('/issues/report', formData);
      setMessage({ text: "Thank you! Your report has been submitted successfully.", type: 'success' });
      
      // Clear all form fields
      setDescription(''); setImageFile(null); setImagePreview(null);
      setAudioURL(''); setAudioBlob(null);
      if (fileInputRef.current) fileInputRef.current.value = null;

      setTimeout(() => setMessage({ text: '', type: '' }), 5000);

    } catch (err) {
      const errorText = err.response?.data?.error || "Could not get location. Please enable it.";
      setMessage({ text: `Error: ${errorText}`, type: 'error' });
    }
  };
  
  const getMessageIcon = (type) => {
    switch (type) {
        case 'success': return <CheckCircle />;
        case 'error': return <XCircle />;
        case 'info': return <Loader2 className="animate-spin" />;
        default: return <Info />;
    }
  };
  
  return (
    <>
      <div className="dashboard-page">
        <div className="dashboard-header">
          <h2>User Dashboard</h2>
          <div className="civic-score-badge">
            Civic Score: {user?.civic_score || 0}
          </div>
        </div>
        
        <motion.div 
          className="report-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h3 className="report-card-title">
            Report a New Issue in '{selectedCategory}'
          </h3>
          <form onSubmit={handleReportIssue}>
            <div className="report-form-grid">
              <div className="description-column">
                <div className="voice-input-box">
                  <label>Option 1: Describe with Your Voice</label>
                  <div className="voice-controls">
                    {!isRecording ? (
                      <button type="button" onClick={startRecording} disabled={isTranscribing} className="dashboard-button record-btn"><Mic size={18} /> Record</button>
                    ) : (
                      <button type="button" onClick={stopRecording} className="dashboard-button stop-btn"><Square size={18} /> Stop</button>
                    )}
                    {audioURL && <audio src={audioURL} controls style={{height: '40px'}} />}
                    {audioBlob && !isTranscribing && (
                      <button type="button" onClick={handleTranscription} className="dashboard-button transcribe-btn"><Send size={18} /> Transcribe</button>
                    )}
                    {isTranscribing && <Loader2 className="animate-spin" style={{marginLeft: 'auto'}}/>}
                  </div>
                </div>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Or type the description here directly..." rows="8" className="description-input"/>
              </div>

              <div className="proof-column">
                <label htmlFor="file-input" className="file-dropzone">
                  <input ref={fileInputRef} id="file-input" type="file" accept="image/*" onChange={handleFileChange} />
                  {imagePreview ? (
                    <div className="image-preview"><img src={imagePreview} alt="Selected preview" /></div>
                  ) : (
                    <>
                      <UploadCloud size={48} color={getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim()} />
                      <p><span>Click to upload</span> or drag and drop</p>
                      <p>An image of the issue is required</p>
                    </>
                  )}
                </label>
                <button type="submit" className="dashboard-button submit-btn">Submit Full Report</button>
              </div>
            </div>
          </form>

          <AnimatePresence>
            {message.text && (
              <motion.div 
                className={`status-message ${message.type}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {getMessageIcon(message.type)}
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="chat-fab" onClick={() => setIsChatOpen(true)}>
        <Bot size={32} />
      </div>
      {isChatOpen && <Chatbot role="USER" onClose={() => setIsChatOpen(false)} />}
    </>
  );
}