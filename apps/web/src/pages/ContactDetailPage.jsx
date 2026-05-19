
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { useAuth } from '@/contexts/AuthContext.jsx';
import pb from '@/lib/pocketbaseClient.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowLeft, Plus, Trash2, CalendarPlus as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';

const ContactDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [contact, setContact] = useState(null);
  const [notes, setNotes] = useState([]);
  const [followup, setFollowup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [followupDate, setFollowupDate] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const contactRecord = await pb.collection('contacts').getOne(id, { $autoCancel: false });
      setContact(contactRecord);

      const notesRecords = await pb.collection('notes').getList(1, 100, {
        filter: `contactId="${id}"`,
        sort: '-created',
        $autoCancel: false
      });
      setNotes(notesRecords.items);

      const followupRecords = await pb.collection('followups').getList(1, 1, {
        filter: `contactId="${id}" && completed=false`,
        sort: '-created',
        $autoCancel: false
      });
      if (followupRecords.items.length > 0) {
        setFollowup(followupRecords.items[0]);
        setFollowupDate(new Date(followupRecords.items[0].followupDate));
      }
    } catch (error) {
      toast('Failed to load contact details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    try {
      await pb.collection('notes').create({
        contactId: id,
        ownerId: currentUser.id,
        content: noteContent
      }, { $autoCancel: false });
      toast('Note added');
      setNoteDialogOpen(false);
      setNoteContent('');
      fetchData();
    } catch (error) {
      toast('Failed to add note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await pb.collection('notes').delete(noteId, { $autoCancel: false });
      toast('Note deleted');
      fetchData();
    } catch (error) {
      toast('Failed to delete note');
    }
  };

  const handleSetFollowup = async () => {
    if (!followupDate) return;
    try {
      if (followup) {
        await pb.collection('followups').update(followup.id, {
          followupDate: followupDate.toISOString()
        }, { $autoCancel: false });
      } else {
        await pb.collection('followups').create({
          contactId: id,
          ownerId: currentUser.id,
          followupDate: followupDate.toISOString(),
          completed: false
        }, { $autoCancel: false });
      }
      toast('Follow-up date updated');
      fetchData();
    } catch (error) {
      toast('Failed to update follow-up');
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading contact...</p>
          </div>
        </div>
      </>
    );
  }

  if (!contact) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Contact not found</h2>
            <Button onClick={() => navigate('/dashboard')}>Back to dashboard</Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`${contact.name} - CRM Pro`}</title>
        <meta name="description" content={`Contact details for ${contact.name}`} />
      </Helmet>
      <Header />
      <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="mb-6 transition-all duration-200 active:scale-[0.98]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="bg-card rounded-2xl shadow-sm p-8 mb-6">
            <h1 className="text-3xl font-bold mb-6">{contact.name}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Email</p>
                <p className="font-medium">{contact.email}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Phone</p>
                <p className="font-medium">{contact.phone || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Company</p>
                <p className="font-medium">{contact.company || '—'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Created</p>
                <p className="font-medium">{format(new Date(contact.created), 'MMM d, yyyy')}</p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl shadow-sm p-8 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Follow-up</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
              <div className="flex-1">
                <Label>Follow-up date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left mt-2">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {followupDate ? format(followupDate, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={followupDate}
                      onSelect={setFollowupDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <Button onClick={handleSetFollowup} disabled={!followupDate}>
                {followup ? 'Update follow-up' : 'Set follow-up'}
              </Button>
            </div>
          </div>

          <div className="bg-card rounded-2xl shadow-sm p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold">Notes</h2>
              <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="transition-all duration-200 active:scale-[0.98]">
                    <Plus className="w-4 h-4 mr-2" />
                    Add note
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add note</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddNote} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="note">Note content</Label>
                      <Textarea
                        id="note"
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                        rows={4}
                        required
                        className="text-foreground"
                      />
                    </div>
                    <Button type="submit" className="w-full">Add note</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {notes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No notes yet. Add your first note to track interactions.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {notes.map((note) => (
                  <div key={note.id} className="border rounded-xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(note.created), 'MMM d, yyyy h:mm a')}
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteNote(note.id)}
                        className="transition-all duration-200 active:scale-[0.98]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="leading-relaxed">{note.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactDetailPage;
