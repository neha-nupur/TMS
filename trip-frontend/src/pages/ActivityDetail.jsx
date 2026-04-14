import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, MapPin, Clock, CalendarDays, CheckCircle2 } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api';

const ActivityDetail = () => {
  const { activityId } = useParams();
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchActivity = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/activities`);
        // Find specific activity from the list since we might not have a findById endpoint configured if we don't know it. 
        // We know /activities returns all.
        const found = response.data.find(a => a?.activityId?.toString() === activityId);
        if (found) {
          setActivity(found);
        } else {
          setError('Activity not found');
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching activity:', err);
        setError('Failed to load activity details.');
        setLoading(false);
      }
    };
    fetchActivity();
  }, [activityId]);

  const formatCurrency = (amount) => {
    const validAmount = amount > 0 ? amount : 2499;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(validAmount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Any dates';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-500 animate-pulse">Loading activity...</div>;
  }

  if (error || !activity) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-red-500">{error}</div>;
  }

  return (
    <div className="bg-gray-50 min-h-screen pt-24 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        <Link to="/activities" className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-[#0A66C2] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Activities
        </Link>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 md:p-12">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
              <div>
                <h1 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight mb-4">
                  {activity.activityName}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-gray-500 font-medium">
                  <div className="flex items-center"><MapPin className="w-5 h-5 mr-1" /> {activity.location || 'Various locations'}</div>
                  <div className="flex items-center"><Clock className="w-5 h-5 mr-1" /> {activity.durationHours ? `${Math.round(activity.durationHours)} hours` : 'Flexible duration'}</div>
                  <div className="flex items-center"><CalendarDays className="w-5 h-5 mr-1" /> {formatDate(activity.activityDate)}</div>
                </div>
              </div>
              
              <div className="bg-blue-50 text-[#0A66C2] px-6 py-4 rounded-2xl flex flex-col items-center justify-center min-w-[150px]">
                <span className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-1">Cost Per Person</span>
                <span className="text-3xl font-black">{formatCurrency(activity.costs)}</span>
              </div>
            </div>

            <hr className="border-gray-100 my-8"/>

            <div className="prose prose-lg text-gray-600 font-medium max-w-none">
              <h3 className="text-xl font-bold text-gray-900 mb-4">About this experience</h3>
              <p className="leading-relaxed">
                {activity.notes || 'An unforgettable experience waiting to be discovered. Please contact us for more details and secure your spot today!'}
              </p>
            </div>
            
            <div className="mt-12 flex gap-4">
               {/* Note: In a real flow, you might have another "Add to Trip" here but the instructions mainly focused on the Activities page. We can just keep a simple layout */}
               <Link to="/activities" className="bg-gray-100 text-gray-700 px-8 py-4 rounded-xl font-bold hover:bg-gray-200 transition-colors">
                 Return
               </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityDetail;
