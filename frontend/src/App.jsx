import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Vote, Shield, Users, CheckCircle, Clock, TrendingUp, Lock, FileText } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import axios from 'axios'

const API_URL = 'http://localhost:8004'

function App() {
  const [proposals, setProposals] = useState([])
  const [selectedProposal, setSelectedProposal] = useState(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [voteStats, setVoteStats] = useState(null)

  useEffect(() => {
    fetchProposals()
    fetchVoteStats()
  }, [])

  const fetchProposals = async () => {
    try {
      const response = await axios.get(`${API_URL}/proposals`)
      setProposals(response.data)
    } catch (error) {
      console.error('Failed to fetch proposals:', error)
    }
  }

  const fetchVoteStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`)
      setVoteStats(response.data)
    } catch (error) {
      console.error('Failed to fetch vote stats:', error)
    }
  }

  const castVote = async (proposalId, option) => {
    try {
      await axios.post(`${API_URL}/vote`, { proposal_id: proposalId, option })
      setHasVoted(true)
      fetchProposals()
      fetchVoteStats()
    } catch (error) {
      console.error('Vote failed:', error)
    }
  }

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444']

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-[#0d1117] to-[#0a0a0f]">
      {/* Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="border-b border-blue-500/20 bg-[#0a0a0f]/80 backdrop-blur-xl"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Vote className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
              CivicVoice
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Shield className="w-4 h-4 text-green-400" />
            <span>Blockchain-Secured</span>
          </div>
        </div>
      </motion.header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12"
        >
          <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-blue-400" />
              <span className="text-gray-400 text-sm">Total Voters</span>
            </div>
            <p className="text-3xl font-bold text-blue-400">{voteStats?.total_voters || 0}</p>
          </div>
          <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-500/5 border border-indigo-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <CheckCircle className="w-5 h-5 text-indigo-400" />
              <span className="text-gray-400 text-sm">Votes Cast</span>
            </div>
            <p className="text-3xl font-bold text-indigo-400">{voteStats?.votes_cast || 0}</p>
          </div>
          <div className="bg-gradient-to-br from-violet-500/10 to-violet-500/5 border border-violet-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className="w-5 h-5 text-violet-400" />
              <span className="text-gray-400 text-sm">Turnout</span>
            </div>
            <p className="text-3xl font-bold text-violet-400">{voteStats?.turnout || 0}%</p>
          </div>
          <div className="bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border border-cyan-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Lock className="w-5 h-5 text-cyan-400" />
              <span className="text-gray-400 text-sm">Security</span>
            </div>
            <p className="text-3xl font-bold text-cyan-400">100%</p>
          </div>
        </motion.div>

        {/* Active Proposals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-[#0d1117] to-[#0a0a0f] border border-blue-500/20 rounded-2xl p-8 mb-8"
        >
          <h2 className="text-xl font-semibold mb-6 text-blue-400">Active Proposals</h2>
          <div className="space-y-4">
            {proposals.map((proposal) => (
              <motion.div
                key={proposal.id}
                whileHover={{ scale: 1.01 }}
                className="bg-[#0a0a0f]/50 border border-blue-500/20 rounded-xl p-6 cursor-pointer hover:border-blue-500/40 transition-colors"
                onClick={() => setSelectedProposal(proposal)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-5 h-5 text-blue-400" />
                      <span className="text-sm text-gray-400">#{proposal.id}</span>
                      <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">{proposal.category}</span>
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{proposal.title}</h3>
                    <p className="text-gray-400 text-sm">{proposal.description}</p>
                  </div>
                  <div className="text-right ml-4">
                    <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                      <Clock className="w-4 h-4" />
                      <span>{proposal.time_remaining}</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-400">{proposal.votes} votes</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-gray-800 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full transition-all"
                      style={{ width: `${proposal.progress}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-400">{proposal.progress}%</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Voting Modal */}
        {selectedProposal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
            onClick={() => setSelectedProposal(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gradient-to-br from-[#0d1117] to-[#0a0a0f] border border-blue-500/20 rounded-2xl p-8 max-w-2xl w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-2xl font-bold mb-4 text-blue-400">Cast Your Vote</h3>
              <div className="mb-6">
                <h4 className="text-xl font-semibold mb-2">{selectedProposal.title}</h4>
                <p className="text-gray-400">{selectedProposal.description}</p>
              </div>
              
              {!hasVoted ? (
                <div className="space-y-3 mb-6">
                  {selectedProposal.options.map((option, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => castVote(selectedProposal.id, option)}
                      className="w-full flex items-center justify-between bg-[#0a0a0f]/50 border border-blue-500/20 rounded-lg p-4 hover:border-blue-500/40 transition-colors"
                    >
                      <span className="font-semibold">{option}</span>
                      <Vote className="w-5 h-5 text-blue-400" />
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 mb-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                    <div>
                      <p className="font-semibold text-green-400">Vote Recorded</p>
                      <p className="text-sm text-gray-400">Your vote has been securely recorded on the blockchain</p>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={() => setSelectedProposal(null)}
                className="w-full px-6 py-3 border border-gray-600 rounded-lg text-gray-400 hover:bg-gray-800 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Results Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          <div className="bg-gradient-to-br from-[#0d1117] to-[#0a0a0f] border border-blue-500/20 rounded-2xl p-8">
            <h2 className="text-xl font-semibold mb-6 text-blue-400">Vote Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'For', value: 65 },
                    { name: 'Against', value: 25 },
                    { name: 'Abstain', value: 10 }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {COLORS.map((color, index) => (
                    <Cell key={`cell-${index}`} fill={color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0a0a0f', border: '1px solid #3b82f6' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-gradient-to-br from-[#0d1117] to-[#0a0a0f] border border-blue-500/20 rounded-2xl p-8">
            <h2 className="text-xl font-semibold mb-6 text-blue-400">Participation Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { day: 'Mon', votes: 120 },
                { day: 'Tue', votes: 150 },
                { day: 'Wed', votes: 180 },
                { day: 'Thu', votes: 140 },
                { day: 'Fri', votes: 200 },
                { day: 'Sat', votes: 90 },
                { day: 'Sun', votes: 110 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a2e" />
                <XAxis dataKey="day" stroke="#4a5568" />
                <YAxis stroke="#4a5568" />
                <Tooltip contentStyle={{ backgroundColor: '#0a0a0f', border: '1px solid #3b82f6' }} />
                <Bar dataKey="votes" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

export default App
