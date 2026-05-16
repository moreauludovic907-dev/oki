import { useEffect, useState } from 'react';
import { BottomNav } from '@/components/BottomNav';
import { LoginScreen } from '@/screens/LoginScreen';
import { HomeScreen } from '@/screens/HomeScreen';
import { FieldScreen } from '@/screens/FieldScreen';
import { QuoteDetailScreen } from '@/screens/QuoteDetailScreen';
import { QuotesListScreen } from '@/screens/QuotesListScreen';
import { ClientsScreen } from '@/screens/ClientsScreen';
import { getCurrentSession } from '@/lib/supabase';

export type ScreenName = 'home' | 'quotes' | 'quoteDetail' | 'field' | 'clients';

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [screen, setScreen] = useState<ScreenName>('home');
  const [screenData, setScreenData] = useState<any>(null);

  useEffect(() => {
    getCurrentSession().then(s => setAuthed(!!s));
  }, []);

  const navigate = (s: ScreenName, data?: any) => {
    setScreen(s);
    setScreenData(data);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (authed === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-2 animate-spin"
          style={{ borderColor: '#B845FF', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;
  if (screen === 'field') return <FieldScreen onNavigate={navigate} />;

  return (
    <div className="min-h-screen max-w-md mx-auto" key={screen}>
      <div className="screen-enter">
        {screen === 'home' && <HomeScreen onNavigate={navigate} />}
        {screen === 'quotes' && <QuotesListScreen onNavigate={navigate} />}
        {screen === 'quoteDetail' && screenData && <QuoteDetailScreen quoteId={screenData} onNavigate={navigate} />}
        {screen === 'clients' && <ClientsScreen />}
      </div>
      <BottomNav active={screen === 'quoteDetail' ? 'quotes' : screen} onNavigate={navigate} />
    </div>
  );
}
