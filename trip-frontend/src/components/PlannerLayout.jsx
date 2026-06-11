import React from 'react';
import PlannerSidebar from './PlannerSidebar';

const PlannerLayout = ({ children, currentStep, onStepClick }) => {
    return (
        <div className="min-h-screen bg-white pt-24 pb-12 font-inter text-gray-900">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-8 flex">
                <PlannerSidebar currentStep={currentStep} onStepClick={onStepClick} />
                <div className="flex-1 lg:pl-12 lg:border-l border-gray-100 min-h-[70vh]">
                    <div className="max-w-5xl">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlannerLayout;
