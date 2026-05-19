
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import pb from '@/lib/pocketbaseClient.js';
import { toast } from 'sonner';
import Header from '@/components/Header.jsx';
import { Users, TrendingUp, Calendar } from 'lucide-react';

const TeamStatsPage = () => {
  const [stats, setStats] = useState({
    totalContacts: 0,
    contactsByRep: [],
    upcomingFollowups: 0,
    averagePerRep: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const contacts = await pb.collection('contacts').getList(1, 1000, { $autoCancel: false });
      const users = await pb.collection('users').getList(1, 100, { $autoCancel: false });
      
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);
      const nextWeekStr = nextWeek.toISOString().split('T')[0];
      const todayStr = today.toISOString().split('T')[0];

      const followups = await pb.collection('followups').getList(1, 1000, {
        filter: `followupDate >= "${todayStr}" && followupDate <= "${nextWeekStr}" && completed=false`,
        $autoCancel: false
      });

      const contactsByOwner = {};
      contacts.items.forEach((contact) => {
        if (!contactsByOwner[contact.ownerId]) {
          contactsByOwner[contact.ownerId] = 0;
        }
        contactsByOwner[contact.ownerId]++;
      });

      const contactsByRep = users.items
        .filter((user) => user.role === 'sales_rep')
        .map((user) => ({
          name: user.name,
          count: contactsByOwner[user.id] || 0
        }))
        .sort((a, b) => b.count - a.count);

      const totalReps = contactsByRep.length || 1;
      const averagePerRep = Math.round(contacts.items.length / totalReps);

      setStats({
        totalContacts: contacts.items.length,
        contactsByRep,
        upcomingFollowups: followups.items.length,
        averagePerRep
      });
    } catch (error) {
      toast('Failed to load team stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading stats...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Team stats - CRM Pro</title>
        <meta name="description" content="View team performance and sales statistics." />
      </Helmet>
      <Header />
      <div className="min-h-[calc(100vh-4rem)] bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Team stats</h1>
            <p className="text-muted-foreground">Overview of team performance and metrics</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
              <p className="text-3xl font-bold mb-1">{stats.totalContacts}</p>
              <p className="text-sm text-muted-foreground">Total contacts</p>
            </div>

            <div className="bg-card rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
              </div>
              <p className="text-3xl font-bold mb-1">{stats.averagePerRep}</p>
              <p className="text-sm text-muted-foreground">Average per rep</p>
            </div>

            <div className="bg-card rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
              </div>
              <p className="text-3xl font-bold mb-1">{stats.upcomingFollowups}</p>
              <p className="text-sm text-muted-foreground">Follow-ups next 7 days</p>
            </div>
          </div>

          <div className="bg-card rounded-2xl shadow-sm p-8">
            <h2 className="text-2xl font-semibold mb-6">Contacts by sales rep</h2>
            {stats.contactsByRep.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No sales reps found</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.contactsByRep.map((rep, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{rep.name}</span>
                        <span className="text-sm text-muted-foreground">{rep.count} contacts</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${stats.totalContacts > 0 ? (rep.count / stats.totalContacts) * 100 : 0}%`
                          }}
                        ></div>
                      </div>
                    </div>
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

export default TeamStatsPage;
