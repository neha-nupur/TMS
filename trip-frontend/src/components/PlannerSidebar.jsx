import React from 'react';
import { MapPin, Calendar, Users, Hotel, UtensilsCrossed, Car, CheckCircle2, ChevronRight, Flag, Navigation, Activity, CreditCard } from 'lucide-react';

export const PLANNER_STEPS = [
    { id: 'destination', label: 'DESTINATION', icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: 'hotels', label: 'STAY', icon: <Hotel className="w-3.5 h-3.5" /> },
    { id: 'food', label: 'DINING', icon: <UtensilsCrossed className="w-3.5 h-3.5" /> },
    { id: 'transport', label: 'TRANSPORT', icon: <Car className="w-3.5 h-3.5" /> },
    { id: 'activities', label: 'ACTIVITIES', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'review', label: 'REVIEW', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
    { id: 'payment', label: 'PAYMENT', icon: <CreditCard className="w-3.5 h-3.5" /> }
];

const PlannerSidebar = ({ currentStep }) => {
    const currentIndex = PLANNER_STEPS.findIndex(step => step.id === currentStep);

    return (
        <aside className="hidden lg:flex flex-col w-64 sticky top-24 h-[calc(100vh-6rem)] pr-6 font-inter">
            <div className="mb-10">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">Trip Planner</h2>
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">7 STEPS TO PARADISE</p>
            </div>

            <nav className="flex-1 space-y-4">
                {PLANNER_STEPS.map((step, index) => {
                    const isCompleted = index < currentIndex;
                    const isActive = index === currentIndex;
                    
                    return (
                        <div 
                            key={step.id} 
                            className={`flex items-center gap-4 transition-colors ${
                                isActive 
                                ? 'text-[#0A66C2]' 
                                : isCompleted 
                                    ? 'text-gray-900' 
                                    : 'text-gray-300'
                            }`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                                isActive ? 'border-[#0A66C2] bg-blue-50 text-[#0A66C2]' 
                                : isCompleted ? 'border-gray-200 bg-gray-50 text-emerald-600' 
                                : 'border-gray-100 bg-white text-gray-300'
                            }`}>
                                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.icon}
                            </div>
                            
                            <span className={`text-[10px] font-black tracking-widest uppercase ${isActive ? 'text-[#0A66C2]' : (isCompleted ? 'text-gray-700' : 'text-gray-400')}`}>
                                {step.label}
                            </span>

                            {isActive && (
                                <div className="ml-auto w-1 h-4 bg-[#0A66C2] rounded-l-full" />
                            )}
                        </div>
                    );
                })}
            </nav>
        </aside>
    );
};

export default PlannerSidebar;
