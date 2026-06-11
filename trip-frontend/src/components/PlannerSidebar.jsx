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

const PlannerSidebar = ({ currentStep, onStepClick }) => {
    const currentIndex = PLANNER_STEPS.findIndex(step => step.id === currentStep);

    return (
        <aside className="hidden lg:flex flex-col w-64 sticky top-24 h-[calc(100vh-6rem)] pr-6 font-inter select-none">
            <div className="mb-10">
                <h2 className="text-xl font-black text-gray-900 tracking-tight">Trip Planner</h2>
                <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mt-1">7 STEPS TO PARADISE</p>
            </div>

            <nav className="flex-1 space-y-4">
                {PLANNER_STEPS.map((step, index) => {
                    const isCompleted = index < currentIndex;
                    const isActive = index === currentIndex;
                    const isClickable = onStepClick && (isCompleted || isActive || index <= currentIndex + 1);
                    
                    return (
                        <button 
                            key={step.id} 
                            onClick={() => isClickable && onStepClick(step.id)}
                            disabled={!isClickable}
                            className={`w-full flex items-center gap-4 text-left transition-all duration-300 ${
                                isClickable ? 'cursor-pointer hover:translate-x-1' : 'cursor-not-allowed opacity-50'
                            } ${
                                isActive 
                                ? 'text-[#0A66C2]' 
                                : isCompleted 
                                    ? 'text-gray-700 hover:text-[#0A66C2]' 
                                    : 'text-gray-300'
                            }`}
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-all duration-300 ${
                                isActive ? 'border-[#0A66C2] bg-blue-50 text-[#0A66C2] scale-110 shadow-md shadow-blue-100' 
                                : isCompleted ? 'border-gray-200 bg-gray-50 text-emerald-600 group-hover:border-[#0A66C2]' 
                                : 'border-gray-100 bg-white text-gray-300'
                            }`}>
                                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.icon}
                            </div>
                            
                            <span className={`text-[10px] font-black tracking-widest uppercase transition-all duration-300 ${
                                isActive ? 'text-[#0A66C2]' : (isCompleted ? 'text-gray-600' : 'text-gray-400')
                            }`}>
                                {step.label}
                            </span>

                            {isActive && (
                                <div className="ml-auto w-1 h-4 bg-[#0A66C2] rounded-l-full animate-pulse" />
                            )}
                        </button>
                    );
                })}
            </nav>
        </aside>
    );
};

export default PlannerSidebar;
