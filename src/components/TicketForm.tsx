import React, { useState, useEffect } from 'react';
import { X, Save, Camera, Paperclip, AlertCircle } from 'lucide-react';
import type { 
  Ticket, 
  CreateTicketRequest, 
  UpdateTicketRequest, 
  Priority, 
  TicketCategory,
  Site,
  Asset 
} from '../types';
import { useAuthStore } from '../stores/authStore';

interface TicketFormProps {
  ticket?: Ticket | null;
  sites: Site[];
  assets: Asset[];
  onSubmit: (data: CreateTicketRequest | UpdateTicketRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const priorityOptions: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-700' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-700' },
];

const categoryOptions: { value: TicketCategory; label: string }[] = [
  { value: 'hardware', label: 'Hardware' },
  { value: 'software', label: 'Software' },
  { value: 'move', label: 'Move/Add/Change' },
  { value: 'network', label: 'Network' },
  { value: 'security', label: 'Security' },
];

export const TicketForm: React.FC<TicketFormProps> = ({
  ticket,
  sites,
  assets,
  onSubmit,
  onCancel,
  isLoading = false,
}) => {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    title: ticket?.title || '',
    description: ticket?.description || '',
    priority: ticket?.priority || 'medium' as Priority,
    category: ticket?.category || 'hardware' as TicketCategory,
    siteId: ticket?.site.id || sites[0]?.id || '',
    assignedTo: ticket?.assignedTo || '',
    tags: ticket?.tags?.join(', ') || '',
    assetIds: ticket?.assets?.map(asset => asset.id) || [] as string[],
    slaDeadline: ticket?.slaDeadline ? new Date(ticket.slaDeadline).toISOString().split('T')[0] : '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.siteId) {
      newErrors.siteId = 'Site is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData: CreateTicketRequest | UpdateTicketRequest = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      category: formData.category,
      assignedTo: formData.assignedTo || undefined,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
      assets: formData.assetIds,
      slaDeadline: formData.slaDeadline ? new Date(formData.slaDeadline) : undefined,
    };

    if (!ticket) {
      // Create new ticket
      (submitData as CreateTicketRequest).siteId = formData.siteId;
    }

    onSubmit(submitData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAssetToggle = (assetId: string) => {
    setFormData(prev => ({
      ...prev,
      assetIds: prev.assetIds.includes(assetId)
        ? prev.assetIds.filter(id => id !== assetId)
        : [...prev.assetIds, assetId]
    }));
  };

  // Filter assets by selected site
  const siteAssets = assets.filter(asset => 
    formData.siteId && asset.location.floorPlanId && 
    // This would need to be adjusted based on your data structure
    true // For now, show all assets
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            {ticket ? 'Edit Ticket' : 'Create New Ticket'}
          </h2>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg touch-target"
            disabled={isLoading}
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Brief description of the issue"
              disabled={isLoading}
            />
            {errors.title && (
              <p className="text-red-600 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Detailed description of the issue"
              disabled={isLoading}
            />
            {errors.description && (
              <p className="text-red-600 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          {/* Priority and Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as Priority }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                disabled={isLoading}
              >
                {priorityOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as TicketCategory }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                disabled={isLoading}
              >
                {categoryOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Site */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Site *
            </label>
            <select
              value={formData.siteId}
              onChange={(e) => setFormData(prev => ({ ...prev, siteId: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              disabled={isLoading}
            >
              <option value="">Select a site</option>
              {sites.map(site => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
            {errors.siteId && (
              <p className="text-red-600 text-sm mt-1">{errors.siteId}</p>
            )}
          </div>

          {/* Assigned To */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assigned To
            </label>
            <select
              value={formData.assignedTo}
              onChange={(e) => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              disabled={isLoading}
            >
              <option value="">Unassigned</option>
              {/* This would be populated with actual users */}
              <option value="tech-1">John Doe</option>
              <option value="tech-2">Jane Smith</option>
            </select>
          </div>

          {/* SLA Deadline */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              SLA Deadline
            </label>
            <input
              type="date"
              value={formData.slaDeadline}
              onChange={(e) => setFormData(prev => ({ ...prev, slaDeadline: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              disabled={isLoading}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="urgent, hardware, server (comma separated)"
              disabled={isLoading}
            />
          </div>

          {/* Assets */}
          {siteAssets.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Related Assets
              </label>
              <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg p-2 space-y-2">
                {siteAssets.map(asset => (
                  <label key={asset.id} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.assetIds.includes(asset.id)}
                      onChange={() => handleAssetToggle(asset.id)}
                      className="rounded text-primary-600"
                      disabled={isLoading}
                    />
                    <span className="text-sm text-gray-700">
                      {asset.name} ({asset.type})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Attachments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Attachments
            </label>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  disabled={isLoading}
                />
                <label
                  htmlFor="file-upload"
                  className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 touch-target"
                >
                  <Paperclip size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-700">Add Files</span>
                </label>
                <label
                  htmlFor="camera-upload"
                  className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 touch-target"
                >
                  <Camera size={16} className="text-gray-500" />
                  <span className="text-sm text-gray-700">Take Photo</span>
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                  id="camera-upload"
                  disabled={isLoading}
                />
              </div>

              {attachedFiles.length > 0 && (
                <div className="space-y-1">
                  {attachedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                      <span className="text-sm text-gray-700 truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700"
                        disabled={isLoading}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Error Message */}
          {Object.keys(errors).length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center space-x-2">
                <AlertCircle size={16} className="text-red-600" />
                <span className="text-sm text-red-700">
                  Please fix the errors above before submitting.
                </span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 touch-target"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 touch-target flex items-center justify-center space-x-2"
              disabled={isLoading}
            >
              <Save size={16} />
              <span>{isLoading ? 'Saving...' : (ticket ? 'Update' : 'Create')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
