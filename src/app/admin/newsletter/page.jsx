'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';
import { FaPlus, FaSpinner, FaEnvelope, FaTimes, FaTrash, FaPaperPlane, FaUsers } from 'react-icons/fa';
import {
  useGetNewslettersQuery,
  useCreateNewsletterMutation,
  useSendNewsletterMutation,
  useGetSubscribersQuery,
  useDeleteNewsletterMutation,
} from '@/redux/api/Newsletter';
import { AdminCardListSkeleton } from '@/components/ui/Skeletons';
import {
  AdminPageHeader,
  AdminSurfaceCard,
  AdminInput,
  AdminTextArea,
  AdminButton,
  AdminTable,
  AdminTableHeader,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  AdminTableCell,
} from '@/components/admin/AdminUi';

export default function NewsletterPage() {
  const router = useRouter();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    content: ''
  });

  // RTK Query hooks
  const { data: newslettersData, isLoading, refetch } = useGetNewslettersQuery({});
  const { data: subscribersData, refetch: refetchSubscribers } = useGetSubscribersQuery({ status: 'active' });
  const [createNewsletter, { isLoading: isCreating }] = useCreateNewsletterMutation();
  const [sendNewsletter, { isLoading: isSending }] = useSendNewsletterMutation();
  const [deleteNewsletter, { isLoading: isDeleting }] = useDeleteNewsletterMutation();

  const newsletters = newslettersData?.data?.newsletters || [];
  const subscribers = subscribersData?.data?.subscribers || [];
  const [showSubscribersModal, setShowSubscribersModal] = useState(false);
  const [sendingNewsletterId, setSendingNewsletterId] = useState(null);
  const [deletingNewsletterId, setDeletingNewsletterId] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCreateNewsletter = async () => {
    if (!formData.title || !formData.subject || !formData.content) {
      Swal.fire({
        title: 'Validation Error',
        text: 'Please fill in all fields',
        icon: 'error'
      });
      return;
    }

    try {
      const result = await createNewsletter(formData).unwrap();

      if (result.success) {
        Swal.fire({
          title: 'Success!',
          text: 'Newsletter created successfully',
          icon: 'success'
        });
        setShowCreateModal(false);
        setFormData({ title: '', subject: '', content: '' });
        refetch();
      }
    } catch (error) {
      console.error('Create newsletter error:', error);
      Swal.fire({
        title: 'Error!',
        text: error?.data?.message || error?.message || 'Failed to create newsletter',
        icon: 'error'
      });
    }
  };

  const handleSendNewsletter = async (newsletterId) => {
    const recipientCount = subscribers.length;

    const result = await Swal.fire({
      title: 'Send Newsletter?',
      html: `This will send the newsletter to <b>${recipientCount}</b> active subscribers. Are you sure?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, send it!',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    setSendingNewsletterId(newsletterId);

    try {
      const result = await sendNewsletter({ newsletterId }).unwrap();

      if (result.success) {
        Swal.fire({
          title: 'Sent!',
          html: `Newsletter sent successfully to <b>${result.data.sentCount}</b> subscribers!`,
          icon: 'success'
        });
        refetch();
      }
    } catch (error) {
      console.error('Send newsletter error:', error);
      Swal.fire({
        title: 'Error!',
        text: error?.data?.message || error?.message || 'Failed to send newsletter',
        icon: 'error'
      });
    } finally {
      setSendingNewsletterId(null);
    }
  };

  const handleDeleteNewsletter = async (newsletterId, newsletterSubject) => {
    const result = await Swal.fire({
      title: 'Delete Newsletter?',
      html: `Are you sure you want to delete <strong>"${newsletterSubject}"</strong>?<br><br>This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    setDeletingNewsletterId(newsletterId);

    try {
      const result = await deleteNewsletter(newsletterId).unwrap();

      if (result.success) {
        Swal.fire({
          title: 'Deleted!',
          text: 'Newsletter has been deleted successfully.',
          icon: 'success'
        });
        refetch();
      }
    } catch (error) {
      console.error('Delete newsletter error:', error);
      Swal.fire({
        title: 'Error!',
        text: error?.data?.message || error?.message || 'Failed to delete newsletter',
        icon: 'error'
      });
    } finally {
      setDeletingNewsletterId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-PK', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return <AdminCardListSkeleton rows={4} />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Communications"
        title="Newsletter Management"
        description="Compose dispatches and manage active storefront subscribers"
        actions={
          <AdminButton
            type="button"
            variant="primary"
            onClick={() => setShowCreateModal(true)}
          >
            <FaPlus className="w-3 h-3" /> Create Newsletter
          </AdminButton>
        }
      />

      {/* Newsletters List */}
      <AdminSurfaceCard className="overflow-hidden">
        <AdminTable>
          <AdminTableHeader>
            <AdminTableRow>
              <AdminTableHead>Subject</AdminTableHead>
              <AdminTableHead>Status</AdminTableHead>
              <AdminTableHead>Recipients</AdminTableHead>
              <AdminTableHead>Created</AdminTableHead>
              <AdminTableHead>Sent At</AdminTableHead>
              <AdminTableHead>Actions</AdminTableHead>
            </AdminTableRow>
          </AdminTableHeader>
          <AdminTableBody>
            {newsletters.length === 0 ? (
              <AdminTableRow>
                <AdminTableCell colSpan={6} className="px-6 py-12 text-center text-mutedForeground">
                  No newsletters found. Create your first newsletter to get started.
                </AdminTableCell>
              </AdminTableRow>
            ) : (
              newsletters.map((newsletter) => (
                <AdminTableRow key={newsletter._id}>
                  <AdminTableCell>
                    <div className="font-medium text-ink">{newsletter.subject}</div>
                    <div className="text-xs text-mutedForeground">{newsletter.title}</div>
                  </AdminTableCell>
                  <AdminTableCell>
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${
                      newsletter.status === 'sent'
                        ? 'bg-emerald-100/80 text-emerald-900'
                        : 'bg-amber-100/80 text-amber-900'
                    }`}>
                      {newsletter.status === 'sent' ? 'Sent' : 'Draft'}
                    </span>
                  </AdminTableCell>
                  <AdminTableCell>
                    <button
                      type="button"
                      onClick={() => {
                        refetchSubscribers();
                        setShowSubscribersModal(true);
                      }}
                      className="text-burgundy hover:text-primaryHover text-xs font-medium inline-flex items-center gap-1.5 underline underline-offset-4 tabular-nums"
                    >
                      <FaUsers className="w-3.5 h-3.5" />
                      {subscribers.length} {subscribers.length === 1 ? 'subscriber' : 'subscribers'}
                    </button>
                  </AdminTableCell>
                  <AdminTableCell className="text-xs text-ink-secondary tabular-nums">
                    {formatDate(newsletter.createdAt)}
                  </AdminTableCell>
                  <AdminTableCell className="text-xs text-ink-secondary tabular-nums">
                    {newsletter.sentAt ? formatDate(newsletter.sentAt) : '-'}
                  </AdminTableCell>
                  <AdminTableCell>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleSendNewsletter(newsletter._id)}
                        disabled={isSending}
                        className="p-1.5 text-ink-secondary hover:bg-cream/60 hover:text-burgundy rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title={newsletter.status === 'sent' ? 'Resend Newsletter' : 'Send Newsletter'}
                      >
                        {sendingNewsletterId === newsletter._id ? <FaSpinner className="animate-spin w-3.5 h-3.5" /> : <FaPaperPlane className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteNewsletter(newsletter._id, newsletter.subject)}
                        disabled={isDeleting}
                        className="p-1.5 text-mutedForeground hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Delete Newsletter"
                      >
                        {deletingNewsletterId === newsletter._id ? <FaSpinner className="animate-spin w-3.5 h-3.5" /> : <FaTrash className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </AdminTableCell>
                </AdminTableRow>
              ))
            )}
          </AdminTableBody>
        </AdminTable>
      </AdminSurfaceCard>

      {/* Create Newsletter Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-cardBackground border border-hairline rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-hairline">
                <h2 className="text-lg font-medium text-ink">Create Newsletter</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setFormData({ title: '', subject: '', content: '' });
                  }}
                  className="p-1.5 rounded-lg text-ink-muted hover:bg-secondaryBackground hover:text-ink transition-colors"
                  aria-label="Close modal"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Title *
                  </label>
                  <AdminInput
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Newsletter Title"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Email Subject *
                  </label>
                  <AdminInput
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    placeholder="Newsletter Subject Line"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Content *
                  </label>
                  <AdminTextArea
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    rows={10}
                    className="resize-none"
                    placeholder="Write your newsletter content here (HTML supported)"
                    required
                  />
                  <p className="text-xs text-mutedForeground mt-1">
                    HTML formatting and line breaks are supported.
                  </p>
                </div>

                <div className="flex gap-3 pt-3 border-t border-hairline">
                  <AdminButton
                    type="button"
                    variant="primary"
                    onClick={handleCreateNewsletter}
                    disabled={isCreating}
                    className="flex-1"
                  >
                    {isCreating ? 'Creating...' : 'Create Newsletter'}
                  </AdminButton>
                  <AdminButton
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setShowCreateModal(false);
                      setFormData({ title: '', subject: '', content: '' });
                    }}
                  >
                    Cancel
                  </AdminButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subscribers Modal */}
      {showSubscribersModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-cardBackground border border-hairline rounded-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-xl">
            <div className="p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-hairline">
                <h2 className="text-lg font-medium text-ink">Newsletter Subscribers</h2>
                <button
                  type="button"
                  onClick={() => setShowSubscribersModal(false)}
                  className="p-1.5 rounded-lg text-ink-muted hover:bg-secondaryBackground hover:text-ink transition-colors"
                  aria-label="Close modal"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-cream/50 border border-hairline rounded-lg p-3.5">
                  <p className="text-xs font-medium text-burgundy tabular-nums">
                    Total Active Subscribers: {subscribers.length}
                  </p>
                </div>

                {subscribers.length === 0 ? (
                  <div className="text-center py-8">
                    <FaEnvelope className="mx-auto text-ink-muted text-3xl mb-3" />
                    <p className="text-sm text-mutedForeground">No active subscribers found</p>
                  </div>
                ) : (
                  <div className="border border-hairline rounded-lg overflow-hidden">
                    <AdminTable>
                      <AdminTableHeader>
                        <AdminTableRow>
                          <AdminTableHead>#</AdminTableHead>
                          <AdminTableHead>Email</AdminTableHead>
                          <AdminTableHead>Subscribed At</AdminTableHead>
                        </AdminTableRow>
                      </AdminTableHeader>
                      <AdminTableBody>
                        {subscribers.map((subscriber, index) => (
                          <AdminTableRow key={subscriber._id || index}>
                            <AdminTableCell className="text-xs text-mutedForeground tabular-nums">
                              {index + 1}
                            </AdminTableCell>
                            <AdminTableCell className="text-xs font-medium text-ink break-all">
                              {subscriber.email}
                            </AdminTableCell>
                            <AdminTableCell className="text-xs text-ink-secondary tabular-nums">
                              {subscriber.subscribedAt
                                ? formatDate(subscriber.subscribedAt)
                                : formatDate(subscriber.createdAt)}
                            </AdminTableCell>
                          </AdminTableRow>
                        ))}
                      </AdminTableBody>
                    </AdminTable>
                  </div>
                )}

                <div className="flex justify-end pt-3 border-t border-hairline">
                  <AdminButton
                    type="button"
                    variant="secondary"
                    onClick={() => setShowSubscribersModal(false)}
                  >
                    Close
                  </AdminButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

