import React, { useState, useRef, useEffect } from 'react';

// --- API Helper ---
// This object contains functions to call your backend
const API_BASE_URL = 'http://localhost:3001';

const api = {
  submitUserInfo: async (userInfo) => {
    const response = await fetch(`${API_BASE_URL}/api/submit-user-info`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userInfo),
    });
    return response.json();
  },
  submitMedicalHistory: async (medicalHistory) => {
    const response = await fetch(`${API_BASE_URL}/api/submit-medical-history`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(medicalHistory),
    });
    return response.json();
  },
  postChatMessage: async (message, history, healthId) => {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, healthId }),
    });
    return response.json();
  },
};

// --- Helper Components ---
function LoadingSpinner() {
  return (
    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
  );
}

function FormInput({ id, label, type = 'text', value, onChange, required = false }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        type={type}
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
      />
    </div>
  );
}

// --- Page 1a: Welcome ---
function Welcome({ setPage, setPhone }) {
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setPhone(phoneNumber);
    setPage('userInfoForm');
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
        Welcome to your AI Health Assistant
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Enter your phone number to start
          </label>
          <input
            type="tel"
            id="phone"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="e.g., +1234567890"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Continue
        </button>
      </form>
    </div>
  );
}

// --- Page 1b: User Info Form ---
function UserInfoForm({ setPage, phone, setGlobalHealthId, setGlobalProfileData }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    address: '',
    gender: 'other',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const fullUserData = { ...formData, contact: phone };
    console.log('Submitting user info:', fullUserData);

    try {
      // This is the JSON object sent to your backend, as requested
      const dataToSend = {
        name: fullUserData.name,
        email: fullUserData.email,
        age: fullUserData.age,
        contact: fullUserData.contact,
        address: fullUserData.address,
        gender: fullUserData.gender,
      };

      const result = await api.submitUserInfo(dataToSend);

      if (result.success || result.healthId) {
        console.log('Received healthId:', result.healthId);
        setGlobalHealthId(result.healthId); // Save for dashboard
        setGlobalProfileData(fullUserData); // Save for dashboard
        setPage('medicalHistoryChat'); // Route to next page
      } else {
        setError(result.message || 'Failed to submit user info.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
        Tell us about yourself
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput id="name" label="Name" value={formData.name} onChange={handleChange} required />
        <FormInput id="email" label="Email" type="email" value={formData.email} onChange={handleChange} required />
        <FormInput id="age" label="Age" type="number" value={formData.age} onChange={handleChange} required />
        <FormInput id="address" label="Address" value={formData.address} onChange={handleChange} required />
        <div>
          <label className="block text-sm font-medium text-gray-700">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="other">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
        >
          {isLoading ? <LoadingSpinner /> : 'Submit & Start Health Chat'}
        </button>
      </form>
    </div>
  );
}

// --- Page 2: Medical History Chat ---
function MedicalHistoryChat({ setPage, setGlobalDashboardData }) {
  const [questions, setQuestions] = useState([
    { key: 'chronicillness', text: 'Hi there! Let\'s go over your medical history. Do you have any chronic illnesses? (e.g., Diabetes, Hypertension, Asthma)' },
    { key: 'allergies', text: 'Thanks. Do you have any known allergies? (e.g., Peanuts, Pollen, Penicillin)' },
    { key: 'surgeriesorpast hospitalisations', text: 'Got it. Have you had any major surgeries or past hospitalisations?' },
    { key: 'currentmedications', text: 'Okay. Are you currently taking any medications?' },
    { key: 'knownconditions', text: 'And finally, are there any other known conditions we should be aware of?' },
  ]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [chatHistory, setChatHistory] = useState([
    { sender: 'ai', text: questions[0].text }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || !inputValue) return;

    const userAnswer = inputValue;
    const currentQuestionKey = questions[currentQuestionIndex].key;

    // Update chat UI
    setChatHistory(prev => [
      ...prev,
      { sender: 'user', text: userAnswer }
    ]);
    setInputValue('');

    // Save answer
    const newAnswers = { ...answers, [currentQuestionKey]: userAnswer };
    setAnswers(newAnswers);

    // Check if more questions
    if (currentQuestionIndex < questions.length - 1) {
      const nextQuestion = questions[currentQuestionIndex + 1];
      setChatHistory(prev => [
        ...prev,
        { sender: 'ai', text: nextQuestion.text }
      ]);
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // All questions answered, submit to backend
      setIsLoading(true);
      setChatHistory(prev => [
        ...prev,
        { sender: 'ai', text: 'Thank you! I\'m now generating your health profile...' }
      ]);

      // Create the JSON body without spaces in keys, as requested
      const medicalHistoryData = {
        chronicillness: newAnswers.chronicillness || 'none',
        allergies: newAnswers.allergies || 'none',
        'surgeriesorpast hospitalisations': newAnswers['surgeriesorpast hospitalisations'] || 'none',
        currentmedications: newAnswers.currentmedications || 'none',
        knownconditions: newAnswers.knownconditions || 'none',
      };
      
      console.log('Submitting medical data:', medicalHistoryData);
      
      try {
        // This one call will trigger all 3 webhooks on the backend
        const result = await api.submitMedicalHistory(medicalHistoryData);
        
        if (result.success) {
          console.log('Received dashboard data:', result);
          setGlobalDashboardData({
            vulnerableFoods: result.vulnerableFoods,
            precautions: result.precautions,
          });
          setPage('dashboard'); // Route to dashboard
        } else {
          // Handle error but still proceed
          console.error('Failed to get dashboard data, using mock data.');
          setGlobalDashboardData({
            vulnerableFoods: result.vulnerableFoods || ['Mock: Error data'],
            precautions: result.precautions || ['Mock: Error data'],
          });
          setPage('dashboard');
        }
      } catch (err) {
        console.error(err);
        setChatHistory(prev => [
          ...prev,
          { sender: 'ai', text: 'There was an error connecting. Redirecting you with mock data.' }
        ]);
        // Set mock data on error and proceed
        setGlobalDashboardData({
            vulnerableFoods: ['Mock: Peanuts', 'Mock: Shellfish'],
            precautions: ['Mock: Carry EpiPen'],
        });
        setTimeout(() => setPage('dashboard'), 2000);
      }
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white p-6 rounded-lg shadow-xl flex flex-col" style={{ height: '70vh' }}>
      <h2 className="text-xl font-bold text-center text-gray-900 mb-4">
        Past Medical History
      </h2>
      <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-gray-50 rounded-md">
        {chatHistory.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'ai' ? 'justify-start' : 'justify-end'}`}>
            <div className={`px-4 py-2 rounded-lg max-w-xs ${msg.sender === 'ai' ? 'bg-gray-200 text-gray-800' : 'bg-indigo-600 text-white'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="mt-4 flex">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isLoading ? 'Processing...' : 'Type your answer...'}
          disabled={isLoading}
          className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-r-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
        >
          {isLoading ? <LoadingSpinner /> : 'Send'}
        </button>
      </form>
    </div>
  );
}

// --- Page 3: Dashboard ---
function Dashboard({ healthId, profileData, dashboardData }) {
  if (!profileData || !dashboardData) {
    return (
      <div className="text-center text-gray-700">
        Loading dashboard data... If this persists, please go back and restart.
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Column 1: Profile & Health ID */}
      <div className="md:col-span-1 space-y-6">
        {/* Health ID Card */}
        <div className="bg-white p-6 rounded-lg shadow-xl">
          <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">
            Health ID
          </h3>
          <p className="text-sm text-gray-500">Your unique AI Health ID is:</p>
          <p className="text-xl font-bold text-indigo-600 break-all">{healthId}</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white p-6 rounded-lg shadow-xl">
          <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">
            My Profile
          </h3>
          <div className="space-y-2 text-sm">
            <p><strong>Name:</strong> {profileData.name}</p>
            <p><strong>Email:</strong> {profileData.email}</p>
            <p><strong>Phone:</strong> {profileData.contact}</p>
            <p><strong>Age:</strong> {profileData.age}</p>
            <p><strong>Gender:</strong> {profileData.gender}</p>
            <p><strong>Address:</strong> {profileData.address}</p>
          </div>
        </div>
      </div>

      {/* Column 2: Vulnerabilities */}
      <div className="md:col-span-1 bg-white p-6 rounded-lg shadow-xl">
        <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">
          Health Recommendations
        </h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-red-600">Vulnerable Foods:</h4>
            <ul className="list-disc list-inside text-sm text-gray-700">
              {dashboardData.vulnerableFoods.map((food, i) => <li key={i}>{food}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-green-600">Precautions:</h4>
            <ul className="list-disc list-inside text-sm text-gray-700">
              {dashboardData.precautions.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </div>
        </div>
      </div>

      {/* Column 3: Dashboard Chatbot */}
      <div className="md:col-span-1">
        <DashboardChatbot healthId={healthId} />
      </div>
    </div>
  );
}

// --- Dashboard Chatbot Component ---
function DashboardChatbot({ healthId }) {
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hello! How can I help you with your health today?' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading || !inputValue) return;

    const userMessage = inputValue;
    const currentChatHistory = [...messages, { sender: 'user', text: userMessage }];
    
    setMessages(currentChatHistory);
    setInputValue('');
    setIsLoading(true);

    try {
      const result = await api.postChatMessage(userMessage, messages, healthId);
      if (result.success) {
        setMessages(prev => [...prev, { sender: 'ai', text: result.reply }]);
      } else {
        setMessages(prev => [...prev, { sender: 'ai', text: result.reply || 'An error occurred.' }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Connection error. Please try again.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-xl flex flex-col" style={{ height: '70vh', minHeight: '400px' }}>
      <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">
        AI Health Chat
      </h3>
      <div className="flex-1 overflow-y-auto space-y-4 p-4 bg-gray-50 rounded-md">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.sender === 'ai' ? 'justify-start' : 'justify-end'}`}>
            <div className={`px-4 py-2 rounded-lg max-w-xs text-sm ${msg.sender === 'ai' ? 'bg-gray-200 text-gray-800' : 'bg-indigo-600 text-white'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>
      <form onSubmit={handleSubmit} className="mt-4 flex">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isLoading ? 'AI is thinking...' : 'Ask a question...'}
          disabled={isLoading}
          className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-r-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
        >
          {isLoading ? <LoadingSpinner /> : 'Send'}
        </button>
      </form>
    </div>
  );
}


// --- Main App Component (Router) ---
function App() {
  const [page, setPage] = useState('welcome'); // 'welcome', 'userInfoForm', 'medicalHistoryChat', 'dashboard'
  
  // Data that gets passed between pages
  const [phone, setPhone] = useState('');
  const [healthId, setHealthId] = useState('');
  const [profileData, setProfileData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);

  const renderPage = () => {
    switch (page) {
      case 'welcome':
        return <Welcome setPage={setPage} setPhone={setPhone} />;
      case 'userInfoForm':
        return <UserInfoForm 
                  setPage={setPage} 
                  phone={phone} 
                  setGlobalHealthId={setHealthId}
                  setGlobalProfileData={setProfileData}
                />;
      case 'medicalHistoryChat':
        return <MedicalHistoryChat 
                  setPage={setPage} 
                  setGlobalDashboardData={setDashboardData}
                />;
      case 'dashboard':
        return <Dashboard 
                  healthId={healthId}
                  profileData={profileData}
                  dashboardData={dashboardData}
                />;
      default:
        return <Welcome setPage={setPage} setPhone={setPhone} />;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8">
      <header className="text-center mb-8">
        <h1 className="text-4xl font-extrabold text-gray-900">
          Agentic Health App
        </h1>
      </header>
      <main>
        {renderPage()}
      </main>
    </div>
  );
}

export default App;


