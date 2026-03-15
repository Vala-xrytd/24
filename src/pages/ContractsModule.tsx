import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useContractsManagement } from '../hooks/useContractsManagement';
import {
  FileText, Plus, Filter, Search, Calendar, DollarSign, AlertCircle,
  Clock, CheckCircle, ChevronDown, Menu, X, Briefcase, Bell, Settings
} from 'lucide-react';

export default function ContractsModule() {
  const { user } = useAuth();
  const { contracts, loading, fetchContracts } = useContractsManagement();
  const [contractorId, setContractorId] = useState<string | null>(null);
  const [selectedContract, setSelectedContract] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('expiry');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const getContractorId = async () => {
      if (!user) return;
      const { data } = await (window as any).supabase
        .from('contractor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();
      
      if (data) {
        setContractorId(data.id);
        fetchContracts(data.id);
      }
    };
    getContractorId();
  }, [user, fetchContracts]);

  const getContractStatus = (contract: any) => {
    const endDate = new Date(contract.contract_end_date);
    const daysUntilExpiry = Math.floor((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return 'expired';
    if (daysUntilExpiry < 30) return 'expiring';
    return contract.status;
  };

  const filteredContracts = contracts.filter(c => {
    const status = getContractStatus(c);
    const matchesStatus = filterStatus === 'all' || status === filterStatus;
    const matchesSearch = c.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         c.contract_number.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const sortedContracts = [...filteredContracts].sort((a, b) => {
    if (sortBy === 'expiry') {
      return new Date(a.contract_end_date).getTime() - new Date(b.contract_end_date).getTime();
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const stats = {
    total: contracts.length,
    active: contracts.filter(c => getContractStatus(c) === 'active').length,
    expiring: contracts.filter(c => getContractStatus(c) === 'expiring').length,
    expired: contracts.filter(c => getContractStatus(c) === 'expired').length,
    totalValue: contracts.reduce((sum, c) => sum + c.contract_amount, 0),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading contracts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Contracts</h1>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition">
              <Bell className="w-5 h-5 text-slate-600" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition">
              <Settings className="w-5 h-5 text-slate-600" />
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              New Contract
            </button>
          </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg p-6 border border-slate-200">
            <div className="text-sm text-slate-600 mb-2">Total Contracts</div>
            <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
          </div>
          <div className="bg-white rounded-lg p-6 border border-slate-200">
            <div className="text-sm text-slate-600 mb-2">Active</div>
            <div className="text-3xl font-bold text-green-600">{stats.active}</div>
          </div>
          <div className="bg-white rounded-lg p-6 border border-slate-200">
            <div className="text-sm text-slate-600 mb-2">Expiring Soon</div>
            <div className="text-3xl font-bold text-yellow-600">{stats.expiring}</div>
          </div>
          <div className="bg-white rounded-lg p-6 border border-slate-200">
            <div className="text-sm text-slate-600 mb-2">Expired</div>
            <div className="text-3xl font-bold text-red-600">{stats.expired}</div>
          </div>
          <div className="bg-white rounded-lg p-6 border border-slate-200">
            <div className="text-sm text-slate-600 mb-2">Total Value</div>
            <div className="text-2xl font-bold text-blue-600">UGX {(stats.totalValue / 1000000).toFixed(1)}M</div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white rounded-lg p-6 border border-slate-200 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search contracts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="expiring">Expiring Soon</option>
              <option value="expired">Expired</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="expiry">Sort by Expiry</option>
              <option value="created">Sort by Created</option>
            </select>
          </div>
        </div>

        {/* Contracts List */}
        <div className="space-y-4">
          {sortedContracts.length === 0 ? (
            <div className="bg-white rounded-lg p-12 border border-slate-200 text-center">
              <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-700 mb-2">No Contracts Found</h3>
              <p className="text-slate-500 mb-6">Start by creating your first contract</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
              >
                Create Contract
              </button>
            </div>
          ) : (
            sortedContracts.map((contract) => {
              const status = getContractStatus(contract);
              const statusColors = {
                active: 'bg-green-50 border-green-200 text-green-700',
                expiring: 'bg-yellow-50 border-yellow-200 text-yellow-700',
                expired: 'bg-red-50 border-red-200 text-red-700',
              };

              const daysUntilExpiry = Math.floor(
                (new Date(contract.contract_end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );

              return (
                <div
                  key={contract.id}
                  onClick={() => setSelectedContract(contract)}
                  className="bg-white rounded-lg border border-slate-200 hover:shadow-lg transition cursor-pointer p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{contract.contract_number}</h3>
                      <p className="text-slate-600">{contract.client_name}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                      statusColors[status as keyof typeof statusColors] || 'bg-slate-50 border-slate-200'
                    }`}>
                      {status === 'expiring' ? `${daysUntilExpiry} days left` : status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-slate-600 mb-1">Amount</p>
                      <p className="font-semibold text-slate-900">{contract.currency_code} {contract.contract_amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 mb-1">Milestones</p>
                      <p className="font-semibold text-slate-900">{contract.milestones?.length || 0} total</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 mb-1">Expires</p>
                      <p className="font-semibold text-slate-900">{new Date(contract.contract_end_date).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-slate-600 pt-4 border-t border-slate-200">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        {contract.documents?.length || 0} documents
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {contract.invoices?.length || 0} invoices
                      </span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Contract Detail Sidebar */}
      {selectedContract && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center sm:justify-end">
          <div className="bg-white w-full sm:w-96 h-full sm:h-auto sm:max-h-screen overflow-y-auto rounded-t-lg sm:rounded-lg">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">{selectedContract.contract_number}</h2>
              <button
                onClick={() => setSelectedContract(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Client Info */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Client Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-slate-600">Name:</span> {selectedContract.client_name}</p>
                  <p><span className="text-slate-600">Contact:</span> {selectedContract.client_contact_info}</p>
                  <p><span className="text-slate-600">Contract #:</span> {selectedContract.contract_number}</p>
                </div>
              </div>

              {/* Financial Summary */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Financial Summary</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-slate-600">Total Amount:</span> {selectedContract.currency_code} {selectedContract.contract_amount.toLocaleString()}</p>
                  <p><span className="text-slate-600">Paid:</span> UGX {(selectedContract.invoices?.filter((i: any) => i.invoice_status === 'paid').reduce((sum: number, i: any) => sum + i.amount, 0) || 0).toLocaleString()}</p>
                  <p><span className="text-slate-600">Outstanding:</span> UGX {(selectedContract.contract_amount - (selectedContract.invoices?.filter((i: any) => i.invoice_status === 'paid').reduce((sum: number, i: any) => sum + i.amount, 0) || 0)).toLocaleString()}</p>
                </div>
              </div>

              {/* Key Dates */}
              <div>
                <h3 className="font-semibold text-slate-900 mb-3">Key Dates</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="text-slate-600">Start:</span> {new Date(selectedContract.contract_start_date).toLocaleDateString()}</p>
                  <p><span className="text-slate-600">End:</span> {new Date(selectedContract.contract_end_date).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition text-sm font-medium">
                  View Details
                </button>
                <button className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 rounded-lg transition text-sm font-medium">
                  Edit Contract
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
