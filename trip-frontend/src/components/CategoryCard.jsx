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
      className="relative min-w-[280px] md:min-w-[320px] h-[400px] rounded-2xl overflow-hidden cursor-pointer group flex-shrink-0 shadow-lg"
    >
      {/* Background image with zoom on hover */}
      <img
        src={img}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

      {/* Category icon (top-left) */}
      <div className="absolute top-4 left-4 bg-white/15 backdrop-blur-sm text-white text-xl w-10 h-10 rounded-xl flex items-center justify-center border border-white/20">
        {icon}
      </div>

      {/* Badge (top-right) */}
      {badge && (
        <div className={`absolute top-4 right-4 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${badgeColorMap[badgeColor] || 'bg-yellow-500 text-black'}`}>
          {badge}
        </div>
      )}

      {/* Bottom content */}
      <div className="absolute bottom-0 left-0 w-full p-5">
        <h3 className="text-white font-bold text-2xl mb-1 leading-tight">{title}</h3>
        <p className="text-gray-300 text-sm mb-4 line-clamp-2 leading-relaxed">{description}</p>

        {/* Stats row */}
        <div className="flex justify-between items-center mb-4 border-t border-white/10 pt-3">
          <div>
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-0.5">Availability</p>
            <p className="text-white text-sm font-semibold">{trips}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold mb-0.5">From</p>
            <p className="text-white text-sm font-bold">{price}</p>
          </div>
        </div>

        {/* Explore button */}
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-blue-500/20">
          Explore <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default CategoryCard;
