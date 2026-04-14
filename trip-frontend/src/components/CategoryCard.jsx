import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const CategoryCard = ({ category }) => {
  const navigate = useNavigate();
  const { title, slug, description, trips, price, img, icon, badge, badgeColor } = category;

  const handleClick = () => {
    navigate(`/trips/${slug}`);
  };

  const badgeColorMap = {
    yellow: 'bg-yellow-500 text-black',
    red:    'bg-red-500 text-white',
    blue:   'bg-blue-500 text-white',
    green:  'bg-green-500 text-white',
  };

  return (
    <div
      onClick={handleClick}
      className="relative min-w-[300px] h-[300px] rounded-2xl overflow-hidden cursor-pointer group flex-shrink-0 shadow-lg transition-all duration-500 hover:shadow-xl hover:-translate-y-1"
    >
      {/* Background image with fixed height */}
      <div className="h-48 overflow-hidden rounded-xl m-2">
        <img
          src={img}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=800'; }}
        />
      </div>

      {/* Content Section */}
      <div className="px-5 pb-5">
        <div className="flex items-center justify-between mb-2">
           <h3 className="text-gray-900 font-black text-lg tracking-tight group-hover:text-[#0A66C2] transition-colors">{title}</h3>
           <span className="text-xl">{icon}</span>
        </div>
        <p className="text-gray-500 text-xs line-clamp-2 leading-relaxed mb-4">{description}</p>
        
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-[#0A66C2]">
            <span>{trips}</span>
            <div className="flex items-center gap-1">
               <span className="text-gray-400">From</span>
               <span>{price}</span>
            </div>
        </div>
      </div>

      {/* Hover Overlay */}
      <div className="absolute inset-x-0 bottom-0 h-1 bg-[#0A66C2] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
    </div>
  );
};

export default CategoryCard;
