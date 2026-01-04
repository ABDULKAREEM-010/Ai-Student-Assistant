import { useState } from 'react'
import { FaLightbulb, FaClipboardList, FaFileAlt, FaPencilAlt, FaCopy, FaTrash, FaGraduationCap, FaCheckCircle } from 'react-icons/fa'
import './App.css'

function App() {
  const [userInput, setUserInput] = useState('')
  const [selectedMode, setSelectedMode] = useState('explain')
  const [response, setResponse] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const taskModes = [
    { value: 'explain', label: 'Explain a Concept', icon: <FaLightbulb />, desc: 'Get clear explanations' },
    { value: 'mcq', label: 'Generate Quiz Questions', icon: <FaClipboardList />, desc: 'Create practice questions' },
    { value: 'summarize', label: 'Summarize Text', icon: <FaFileAlt />, desc: 'Condense long content' },
    { value: 'improve', label: 'Improve Writing', icon: <FaPencilAlt />, desc: 'Enhance your text' }
  ]

  const getCurrentMode = () => taskModes.find(m => m.value === selectedMode)

  // Format response with better styling
  const formatResponse = (text) => {
    if (!text) return null;

    // Split into lines for processing
    const lines = text.split('\n');
    const formatted = [];
    let currentSection = { header: '', content: [] };

    lines.forEach((line, index) => {
      // Handle section headers with emojis (📚, 🔑, 💡, etc.)
      if (line.match(/^[📚🔑💡🎯✨📌💭🔚]/)) {
        // Save previous section if it has content
        if (currentSection.header || currentSection.content.length > 0) {
          formatted.push({ ...currentSection });
        }
        // Start new section
        currentSection = { header: line.trim(), content: [], type: 'section' };
      }
      // Handle QUESTION headers for MCQs
      else if (line.match(/^QUESTION \d+:/)) {
        // Save previous section
        if (currentSection.header || currentSection.content.length > 0) {
          formatted.push({ ...currentSection });
        }
        // Start new question section
        currentSection = { header: line.trim(), content: [], type: 'question' };
      }
      // Handle separator lines
      else if (line.startsWith('════')) {
        if (currentSection.content.length > 0) {
          formatted.push({ ...currentSection });
          currentSection = { header: '', content: [] };
        }
      }
      // Add content to current section
      else if (line.trim()) {
        currentSection.content.push(line);
      }
    });

    // Add the last section
    if (currentSection.header || currentSection.content.length > 0) {
      formatted.push(currentSection);
    }

    return formatted.map((section, idx) => {
      const isQuestion = section.type === 'question';
      const content = section.content.join('\n');
      
      // Identify special content types
      const hasCorrectAnswer = content.includes('CORRECT ANSWER:');
      const hasExplanation = content.includes('EXPLANATION:');
      const hasOptions = content.match(/^[A-D]\)/m);

      return (
        <div 
          key={idx} 
          className="mb-6 rounded-2xl bg-gradient-to-br from-white to-gray-50 border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1 animate-fadeInUp"
          style={{ animationDelay: `${idx * 0.1}s` }}
        >
          {/* Card Header */}
          {section.header && (
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                  <span className="text-2xl">{section.header.charAt(0)}</span>
                  <span>{section.header.substring(1)}</span>
                </h4>
                {isQuestion && (
                  <span className="text-xs font-bold px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-full shadow-md">
                    MCQ
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Card Body */}
          <div className="p-6">
            {section.content.map((line, i) => {
              // Render MCQ options
              if (line.match(/^[A-D]\)/)) {
                return (
                  <div 
                    key={i} 
                    className="group flex items-start gap-4 p-5 mb-3 rounded-xl border-2 border-gray-200 hover:border-indigo-500 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all duration-300 cursor-pointer transform hover:scale-[1.02] hover:shadow-md"
                  >
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-base flex-shrink-0 shadow-md group-hover:scale-110 transition-transform duration-300">
                      {line.substring(0, 1)}
                    </span>
                    <span className="text-gray-800 leading-relaxed pt-1.5 font-medium">
                      {line.substring(2).trim()}
                    </span>
                  </div>
                );
              }
              
              // Render correct answer
              if (line.includes('CORRECT ANSWER:')) {
                return (
                  <div 
                    key={i} 
                    className="flex items-center gap-4 p-5 mt-5 rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-400 shadow-lg animate-pulse-slow"
                  >
                    <FaCheckCircle className="text-green-600 text-2xl flex-shrink-0 drop-shadow-md" />
                    <span className="font-bold text-green-800 text-lg">
                      {line}
                    </span>
                  </div>
                );
              }
              
              // Render explanation
              if (line.includes('EXPLANATION:')) {
                return (
                  <div 
                    key={i} 
                    className="mt-5 p-5 rounded-xl bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 border-l-4 border-blue-500 shadow-md"
                  >
                    <p className="text-gray-800 leading-relaxed">
                      <span className="font-bold text-blue-900 text-base">
                        {line.split(':')[0]}:
                      </span>
                      <span className="text-gray-700 ml-2 font-medium">
                        {line.split(':').slice(1).join(':').trim()}
                      </span>
                    </p>
                  </div>
                );
              }
              
              // Render bullet points
              if (line.match(/^[•\-\*]\s/)) {
                return (
                  <div key={i} className="flex items-start gap-4 mb-3 pl-2 group hover:bg-indigo-50 p-3 rounded-lg transition-all duration-200">
                    <span className="text-indigo-500 font-bold text-xl mt-0.5 group-hover:scale-125 transition-transform duration-200">•</span>
                    <span className="text-gray-800 leading-relaxed flex-1 font-medium">
                      {line.replace(/^[•\-\*]\s/, '')}
                    </span>
                  </div>
                );
              }
              
              // Render numbered lists
              if (line.match(/^\d+\./)) {
                return (
                  <div key={i} className="flex items-start gap-4 mb-3 group hover:bg-purple-50 p-3 rounded-lg transition-all duration-200">
                    <span className="flex items-center justify-center min-w-[32px] h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-md group-hover:scale-110 transition-transform duration-200">
                      {line.match(/^\d+/)[0]}
                    </span>
                    <span className="text-gray-800 leading-relaxed flex-1 pt-1 font-medium">
                      {line.replace(/^\d+\.\s*/, '')}
                    </span>
                  </div>
                );
              }
              
              // Check for bold patterns (Grammar & Mechanics:, etc.)
              if (line.match(/^[A-Z][^:]+:/)) {
                return (
                  <div key={i} className="mb-4 p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-xl border-l-4 border-indigo-400 shadow-sm hover:shadow-md transition-shadow duration-300">
                    <span className="font-bold text-gray-900 block mb-2 text-base">
                      {line.split(':')[0]}
                    </span>
                    <span className="text-gray-700 leading-relaxed font-medium">
                      {line.split(':').slice(1).join(':').trim()}
                    </span>
                  </div>
                );
              }
              
              // Regular text
              return (
                <p key={i} className="text-gray-800 leading-relaxed mb-3 font-medium text-base">
                  {line}
                </p>
              );
            })}
          </div>
        </div>
      );
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!userInput.trim()) {
      setError('Please enter some text')
      return
    }

    setLoading(true)
    setError('')
    setResponse('')

    try {
      const res = await fetch('http://localhost:5000/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: userInput,
          mode: selectedMode
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong')
      }

      setResponse(data.response)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header Bar */}
        <div className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex items-center justify-center mb-4">
              <div className="flex items-center gap-3">
                <FaGraduationCap className="text-4xl text-indigo-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">AI Student Assistant</h1>
                  <p className="text-xs text-gray-500">Powered by Gemini AI</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-gray-50 flex items-start justify-center">
          <div className="w-full max-w-4xl mx-auto p-8 pt-10">

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mode Selection Dropdown */}
            <div>
              <label htmlFor="mode" className="block text-sm font-semibold text-gray-700 mb-3">
                Select Task Mode
              </label>
              <div className="relative">
                <select
                  id="mode"
                  value={selectedMode}
                  onChange={(e) => setSelectedMode(e.target.value)}
                  className="w-full px-4 py-4 pr-10 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-gray-900 bg-white font-medium shadow-sm hover:border-indigo-400 transition-all cursor-pointer appearance-none"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236366f1'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                    backgroundSize: '1.5em 1.5em'
                  }}
                >
                  {taskModes.map(mode => (
                    <option key={mode.value} value={mode.value}>
                      {mode.label} - {mode.desc}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-2 text-sm text-gray-600 flex items-center gap-2">
                <span className="text-lg">{getCurrentMode()?.icon}</span>
                <span>{getCurrentMode()?.desc}</span>
              </p>
            </div>

            {/* User Input */}
            <div>
              <label htmlFor="input" className="block text-sm font-medium text-gray-700 mb-2">
                {selectedMode === 'explain' ? 'What would you like to understand?' :
                 selectedMode === 'mcq' ? 'Topic for quiz questions' :
                 selectedMode === 'summarize' ? 'Text to summarize' :
                 'Text to improve'}
              </label>
              <textarea
                id="input"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={
                  selectedMode === 'explain' ? 'e.g., "Explain machine learning"' :
                  selectedMode === 'mcq' ? 'e.g., "JavaScript fundamentals"' :
                  selectedMode === 'summarize' ? 'Paste your text here...' :
                  'Paste text to improve...'
                }
                rows="8"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none text-gray-900 bg-white"
              />
              <div className="mt-2 text-xs text-gray-500 text-right">
                {userInput.length} characters
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !userInput.trim()}
              className="w-full px-8 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </form>
          <br />
          {/* Loading Indicator */}
          {loading && (
            <div className="mt-6 bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="animate-spin h-5 w-5 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
                <span className="text-gray-700">Generating response...</span>
              </div>
            </div>
          )}
          {/* Error Message */}
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
          
          {/* AI Response */}
          {response && !loading && (
            <div className="mt-8 animate-fadeIn">
              <div className="mb-6 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-xl border border-indigo-200">
                <h3 className="font-bold text-gray-900 text-xl flex items-center gap-3">
                  <span className="text-2xl"></span>
                  <span>AI Response</span>
                  <span className="text-xs bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 py-1.5 rounded-full font-bold shadow-md">
                    {getCurrentMode()?.label}
                  </span>
                </h3>
                <div className="flex gap-3">
                  <button
                    onClick={() => navigator.clipboard.writeText(response)}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-white border-2 border-indigo-300 text-indigo-700 rounded-lg hover:bg-indigo-50 hover:border-indigo-500 transition-all duration-300 shadow-md hover:shadow-lg font-semibold transform hover:scale-105"
                  >
                    <FaCopy /> Copy All
                  </button>
                  <button
                    onClick={() => setResponse('')}
                    className="flex items-center gap-2 px-4 py-2 text-sm bg-white border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 hover:border-red-500 transition-all duration-300 shadow-md hover:shadow-lg font-semibold transform hover:scale-105"
                  >
                    <FaTrash /> Clear
                  </button>
                </div>
              </div>
              <br />
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                {formatResponse(response)}
              </div>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
