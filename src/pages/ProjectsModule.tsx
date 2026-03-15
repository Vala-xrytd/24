import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Zap, Plus, Filter, MessageSquare, Image, CheckCircle, Clock,
  Calendar, Users, AlertCircle, TrendingUp, Search, Menu, X
} from 'lucide-react';

export default function ProjectsModule() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'tasks', label: 'Tasks', icon: CheckCircle },
    { id: 'chat', label: 'Team Chat', icon: MessageSquare },
    { id: 'sops', label: 'SOPs', icon: Image },
    { id: 'gallery', label: 'Gallery', icon: Image },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Zap className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!selectedProject ? (
          <>
            {/* Projects Grid */}
            <div className="space-y-4">
              <div className="flex gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option>All Projects</option>
                  <option>Active</option>
                  <option>Completed</option>
                </select>
              </div>

              {/* Projects List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    onClick={() => setSelectedProject({ id: i })}
                    className="bg-white rounded-lg border border-slate-200 hover:shadow-lg transition cursor-pointer p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">Project {i}</h3>
                        <p className="text-sm text-slate-600">Contract #12345-{i}</p>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                        Active
                      </span>
                    </div>

                    {/* Progress */}
                    <div className="mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-slate-700">Progress</span>
                        <span className="text-sm font-bold text-slate-900">{60 + (i * 5)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${60 + (i * 5)}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-slate-900">{4 + i}</p>
                        <p className="text-xs text-slate-600">Tasks</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-slate-900">{3 + (i % 2)}</p>
                        <p className="text-xs text-slate-600">Team</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold text-slate-900">{2 + i}</p>
                        <p className="text-xs text-slate-600">Days Left</p>
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="flex gap-2 mt-4 pt-4 border-t border-slate-200">
                      <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded transition">
                        <MessageSquare className="w-4 h-4" />
                        Chat
                      </button>
                      <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded transition">
                        <CheckCircle className="w-4 h-4" />
                        Tasks
                      </button>
                      <button className="flex-1 flex items-center justify-center gap-1 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded transition">
                        <Image className="w-4 h-4" />
                        Gallery
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Project Detail View */}
            <div className="mb-6">
              <button
                onClick={() => setSelectedProject(null)}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6"
              >
                ← Back to Projects
              </button>

              <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900">Project {selectedProject.id}</h2>
                    <p className="text-slate-600">Contract #12345-{selectedProject.id}</p>
                  </div>
                  <span className="px-4 py-2 bg-green-100 text-green-700 font-semibold rounded-lg">
                    Active
                  </span>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-slate-200 mb-6 overflow-x-auto">
                  {tabs.map((tab) => {
                    const IconComponent = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition ${
                          activeTab === tab.id
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-3">Overall Progress</h3>
                      <div className="mb-4">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-slate-700">Completion</span>
                          <span className="text-sm font-bold text-slate-900">65%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-3">
                          <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full" style={{ width: '65%' }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-slate-600 text-sm mb-1">Milestones</p>
                        <p className="text-2xl font-bold text-blue-600">3/5</p>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-slate-600 text-sm mb-1">Team Members</p>
                        <p className="text-2xl font-bold text-green-600">5</p>
                      </div>
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-slate-600 text-sm mb-1">Tasks Completed</p>
                        <p className="text-2xl font-bold text-yellow-600">12/18</p>
                      </div>
                      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                        <p className="text-slate-600 text-sm mb-1">Days Remaining</p>
                        <p className="text-2xl font-bold text-purple-600">14</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'tasks' && (
                  <div className="space-y-4">
                    <button
                      onClick={() => setShowTaskModal(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-sm font-medium"
                    >
                      <Plus className="w-4 h-4" />
                      Add Task
                    </button>

                    {/* Task List */}
                    {[1, 2, 3].map((task) => (
                      <div key={task} className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-slate-900">Task {task}</h4>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            task === 1 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {task === 1 ? 'Completed' : 'In Progress'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mb-3">Task description and details here</p>
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span>Assigned to: John Doe</span>
                          <span>Due: {new Date(Date.now() + task * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'chat' && (
                  <div className="h-96 border border-slate-200 rounded-lg p-4 flex items-center justify-center">
                    <p className="text-slate-500">Team chat interface coming soon</p>
                  </div>
                )}

                {activeTab === 'sops' && (
                  <div className="grid grid-cols-3 gap-4">
                    {[1, 2, 3].map((sop) => (
                      <div key={sop} className="border border-slate-200 rounded-lg overflow-hidden hover:shadow-md transition">
                        <div className="h-32 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                          <Image className="w-8 h-8 text-slate-400" />
                        </div>
                        <div className="p-3">
                          <h4 className="font-semibold text-slate-900 text-sm mb-1">SOP Evidence {sop}</h4>
                          <p className="text-xs text-slate-600">Safety Check</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'gallery' && (
                  <div className="grid grid-cols-4 gap-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                      <div key={item} className="aspect-square bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg flex items-center justify-center cursor-pointer hover:shadow-md transition">
                        <Image className="w-8 h-8 text-slate-400" />
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'calendar' && (
                  <div className="h-96 border border-slate-200 rounded-lg p-4 flex items-center justify-center">
                    <p className="text-slate-500">Calendar interface coming soon</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
