
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient.js';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Search, Download, Eye } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [users, setUsers] = useState({});
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = contacts.filter(
        (contact) =>
          contact.name.toLowerCase().includes(query) ||
          contact.email.toLowerCase().includes(query) ||
          (users[contact.ownerId]?.name || '').toLowerCase().includes(query)
      );
      setFilteredContacts(filtered);
    }
  }, [searchQuery, contacts, users]);

  const fetchData = async () => {
    try {
      const contactsRecords = await pb.collection('contacts').getList(1, 1000, {
        sort: '-created',
        $autoCancel: false
      });
      setContacts(contactsRecords.items);
      setFilteredContacts(contactsRecords.items);

      const usersRecords = await pb.collection('users').getList(1, 100, { $autoCancel: false });
      const usersMap = {};
      usersRecords.items.forEach((user) => {
        usersMap[user.id] = user;
      });
      setUsers(usersMap);
    } catch (error) {
      toast('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    try {
      const allContacts = await pb.collection('contacts').getList(1, 1000, {
        sort: '-created',
        $autoCancel: false
      });

      const allNotes = await pb.collection('notes').getList(1, 5000, {
        sort: '-created',
        $autoCancel: false
      });

      const notesByContact = {};
      allNotes.items.forEach((note) => {
        if (!notesByContact[note.contactId]) {
          notesByContact[note.contactId] = [];
        }
        notesByContact[note.contactId].push(note.content);
      });

      const csvRows = [
        ['Name', 'Email', 'Phone', 'Company', 'Owner', 'Notes'].join(',')
      ];

      allContacts.items.forEach((contact) => {
        const owner = users[contact.ownerId]?.name || 'Unknown';
        const notes = (notesByContact[contact.id] || []).join('; ');
        const row = [
          `"${contact.name}"`,
          `"${contact.email}"`,
          `"${contact.phone || ''}"`,
          `"${contact.company || ''}"`,
          `"${owner}"`,
          `"${notes}"`
        ].join(',');
        csvRows.push(row);
      });

      const csvContent = csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `team-leads-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      toast('CSV exported successfully');
    } catch (error) {
      toast('Failed to export CSV');
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading team leads...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Team leads - CRM Pro</title>
        <meta name="description" content="View and manage all team sales leads." />
      </Helmet>
      <Header />
      <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Team leads</h1>
            <p className="text-muted-foreground">View and export all team contacts</p>
          </div>

          <div className="bg-card rounded-2xl shadow-sm p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <Label htmlFor="search">Search contacts</Label>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="search"
                    type="text"
                    placeholder="Search by name, email, or rep name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 text-foreground"
                  />
                </div>
              </div>
              <Button
                onClick={handleExportCSV}
                className="transition-all duration-200 active:scale-[0.98]"
              >
                <Download className="w-4 h-4 mr-2" />
                Export to CSV
              </Button>
            </div>
          </div>

          <div className="bg-card rounded-2xl shadow-sm overflow-hidden">
            {filteredContacts.length === 0 ? (
              <div className="text-center py-12">
                <h3 className="text-lg font-semibold mb-2">No contacts found</h3>
                <p className="text-muted-foreground">
                  {searchQuery ? 'Try a different search term' : 'No team contacts yet'}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell className="font-medium">{contact.name}</TableCell>
                      <TableCell>{contact.email}</TableCell>
                      <TableCell>{contact.phone || '—'}</TableCell>
                      <TableCell>{contact.company || '—'}</TableCell>
                      <TableCell>{users[contact.ownerId]?.name || 'Unknown'}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => navigate(`/contact/${contact.id}`)}
                          className="transition-all duration-200 active:scale-[0.98]"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ManagerDashboard;
