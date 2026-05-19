
import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { Users, TrendingUp, Calendar, BarChart3 } from 'lucide-react';
import Header from '@/components/Header.jsx';

const HomePage = () => {
  const features = [
    {
      icon: Users,
      title: 'Lead management',
      description: 'Track and organize all your sales contacts in one centralized platform with powerful search and filtering.'
    },
    {
      icon: TrendingUp,
      title: 'Team collaboration',
      description: 'Managers can oversee all team leads while sales reps focus on their own pipeline with role-based access.'
    },
    {
      icon: Calendar,
      title: 'Follow-up tracking',
      description: 'Never miss a follow-up with built-in date tracking and reminders for each contact in your pipeline.'
    },
    {
      icon: BarChart3,
      title: 'Performance insights',
      description: 'Get real-time analytics on team performance, contact distribution, and upcoming follow-ups.'
    }
  ];

  return (
    <>
      <Helmet>
        <title>CRM Pro - Professional sales lead management</title>
        <meta name="description" content="Streamline your sales process with CRM Pro. Manage leads, track follow-ups, and collaborate with your team effectively." />
      </Helmet>
      <Header />
      
      <section className="relative min-h-[90vh] flex items-center">
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1608222351212-18fe0ec7b13b)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/90 to-background/70"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-3xl">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6" style={{letterSpacing: '-0.02em'}}>
              Close more deals with smarter lead management
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed mb-8 max-w-2xl">
              Built for sales teams who need to track contacts, manage follow-ups, and collaborate effectively without the complexity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/signup">
                <Button size="lg" className="text-lg px-8 py-6 transition-all duration-200 active:scale-[0.98]">
                  Get started free
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 transition-all duration-200 active:scale-[0.98]">
                  Login to your account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to manage your pipeline</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Simple, powerful tools designed specifically for sales teams
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-card rounded-2xl p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-primary rounded-3xl p-12 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to transform your sales process?
            </h2>
            <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
              Join sales teams who are closing more deals with better lead management
            </p>
            <Link to="/signup">
              <Button size="lg" variant="secondary" className="text-lg px-8 py-6 transition-all duration-200 active:scale-[0.98]">
                Start managing leads today
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t bg-card py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 CRM Pro. All rights reserved.
            </p>
            <div className="flex gap-6">
              <Link to="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link to="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default HomePage;
