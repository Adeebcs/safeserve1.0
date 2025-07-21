'use client';

import { useState } from 'react';
import HelperHeader from '@/components/HelperHeader';
import ChangePassword from '@/components/ChangePassword';
import HelperFooter from '@/components/HelperFooter';
import HeroSection from './HeroSection';
import BenefitsSection from './BenefitsSection';
import QuickActionsSection from './QuickActionsSection';
import CTASection from './CTASection';

export default function HelperDashboard() {
  const [showChangePassword, setShowChangePassword] = useState(false);

  return (
    <div className="min-h-screen">
      <HelperHeader 
        showChangePassword={showChangePassword}
        setShowChangePassword={setShowChangePassword}
      />
      
      {showChangePassword && (
        <ChangePassword
          onClose={() => setShowChangePassword(false)}
        />
      )}

      <HeroSection />
      <BenefitsSection />
      <QuickActionsSection />
      <CTASection />
      <HelperFooter />
    </div>
  );
}