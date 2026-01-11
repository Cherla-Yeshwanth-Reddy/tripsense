import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API from "../api";
import  Button  from '../components/ui/button';
import { MapPin, Clock, MapPinned, Lightbulb, DollarSign, Zap, ArrowLeft, Printer, LogOut } from 'lucide-react';

function Itinerary({ user, token, onLogout }) {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTrip();
  }, [tripId]);

  const fetchTrip = async () => {
    try {
      const response = await axios.get(`${API}/trips/${tripId}`);
      setTrip(response.data);
    } catch (err) {
      setError('Failed to load trip details');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getCostBadgeColor = (costLevel) => {
    switch (costLevel) {
      case 'free':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'low':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'high':
        return 'bg-orange-100 text-orange-700 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600">Loading your itinerary...</p>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center">
          <p className="text-red-600 mb-4">{error || 'Trip not found'}</p>
          <Button onClick={() => navigate('/trip-builder')} className="rounded-xl">
            Back to Trip Builder
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50">
      <header className="bg-white shadow-sm border-b border-blue-100 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => navigate('/trip-builder')}
              variant="outline"
              className="rounded-xl"
              data-testid="back-button"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-blue-900">TripSense</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={handlePrint}
              variant="outline"
              className="rounded-xl border-blue-200 hover:bg-blue-50"
              data-testid="print-button"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print / Save PDF
            </Button>
            <Button
              onClick={onLogout}
              variant="outline"
              className="rounded-xl border-gray-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600"
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="print-only" style={{ padding: '20px', background: 'white' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '20px', color: '#1e40af' }}>TripSense Itinerary</h1>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8" data-testid="trip-header">
          <h2 className="text-4xl font-bold text-blue-900 mb-4">{trip.destination} Adventure</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-blue-600 font-medium mb-1">Duration</p>
              <p className="text-gray-800 font-semibold">{trip.total_days} Days</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-blue-600 font-medium mb-1">Dates</p>
              <p className="text-gray-800 font-semibold">{trip.start_date}</p>
              <p className="text-gray-600 text-xs">to {trip.end_date}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-blue-600 font-medium mb-1">Budget</p>
              <p className="text-gray-800 font-semibold">₹{trip.budget.toLocaleString()}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-blue-600 font-medium mb-1">Pace</p>
              <p className="text-gray-800 font-semibold">{trip.pace}</p>
            </div>
          </div>
        </div>

        {trip.days.map((day, dayIndex) => (
          <div key={day.id} className="mb-8" data-testid={`day-${day.day_number}`}>
            <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl shadow-lg p-6 mb-6">
              <h3 className="text-2xl font-bold text-white">
                Day {day.day_number}: {day.summary}
              </h3>
            </div>

            <div className="space-y-6">
              {day.activities.map((activity, actIndex) => (
                <div
                  key={activity.id}
                  className="activity-card bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300"
                  data-testid={`activity-card-${dayIndex}-${actIndex}`}
                >
                  <div className="md:flex">
                    <div className="md:w-1/3 relative" style={{ aspectRatio: '16/10' }}>
                      <img
                        src={activity.image_path}
                        alt={activity.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = '/assets/images/fallback.jpg';
                        }}
                        data-testid="activity-image"
                      />
                      <div className="absolute top-3 left-3 bg-white rounded-lg px-3 py-1 shadow-md">
                        <div className="flex items-center text-sm font-semibold text-gray-700">
                          <Clock className="w-4 h-4 mr-1 text-blue-500" />
                          {activity.time}
                        </div>
                      </div>
                    </div>

                    <div className="md:w-2/3 p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-2xl font-bold text-gray-800 mb-1">{activity.title}</h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <MapPinned className="w-4 h-4 text-blue-500" />
                            <span>{activity.location}</span>
                          </div>
                        </div>
                      </div>

                      <p className="text-gray-700 mb-4 leading-relaxed">{activity.description}</p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-purple-100 text-purple-700 border border-purple-200">
                          {activity.category}
                        </span>
                        <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border ${getCostBadgeColor(activity.cost_level)}`}>
                          <DollarSign className="w-3 h-3 mr-1" />
                          {activity.cost_level}
                        </span>
                        <span className="inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium bg-amber-100 text-amber-700 border border-amber-200">
                          <Zap className="w-3 h-3 mr-1" />
                          {activity.energy_level}
                        </span>
                      </div>

                      <div className="bg-blue-50 border-l-4 border-blue-400 rounded-r-xl p-4">
                        <div className="flex items-start">
                          <Lightbulb className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-blue-900 mb-1">Local Tip</p>
                            <p className="text-sm text-blue-800">{activity.local_tip}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="bg-white rounded-3xl shadow-xl p-8 mt-12 text-center no-print">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">Enjoy Your Trip!</h3>
          <p className="text-gray-600 mb-6">
            Have a wonderful time exploring {trip.destination}. Don't forget to share your experiences!
          </p>
          <div className="flex justify-center space-x-4">
            <Button
              onClick={handlePrint}
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl h-12 px-8"
              data-testid="print-bottom-button"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print Itinerary
            </Button>
            <Button
              onClick={() => navigate('/trip-builder')}
              variant="outline"
              className="rounded-xl h-12 px-8"
              data-testid="new-trip-button"
            >
              Plan Another Trip
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Itinerary;