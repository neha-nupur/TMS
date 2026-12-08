import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Compass, ArrowLeft, Sparkles } from 'lucide-react';
import { Button, Badge } from './UI';

const ServiceMaintenance = ({
  title = 'Service Under Development',
  description = 'We are working on bringing this booking experience to Voyager.',
  icon = Sparkles,
  statusLabel = 'Coming Soon',
  expectedNote,
  onBack,
  backLabel = 'Back to Search',
  showExplore = true,
}) => {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm text-center max-w-2xl mx-auto space-y-5">
      <div className="w-16 h-16 rounded-2xl bg-teal-50 border border-teal-100 text-teal-600 flex items-center justify-center mx-auto">
        {React.createElement(icon, { className: 'w-8 h-8' })}
      </div>

      <div className="space-y-2">
        <Badge tone="teal">{statusLabel}</Badge>
        <h3 className="text-2xl font-extrabold text-slate-900">{title}</h3>
        <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">{description}</p>
        {expectedNote && (
          <p className="text-xs font-semibold text-teal-700 pt-1">{expectedNote}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {onBack && (
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4" /> {backLabel}
          </Button>
        )}
        {showExplore && (
          <Button onClick={() => navigate('/destinations')}>
            <Compass className="w-4 h-4" /> Explore Destinations
          </Button>
        )}
      </div>
    </div>
  );
};

export default ServiceMaintenance;
