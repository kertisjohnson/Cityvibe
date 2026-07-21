import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Search, Sparkles, Navigation, Check, Globe, X, ChevronDown } from 'lucide-react';
import { STATES_AND_CITIES } from '../data/staticData';
import { motion, AnimatePresence } from 'motion/react';

interface CitySelectorProps {
  currentState: string;
  currentCityName: string;
  currentCityId: string;
  onCityChange: (state: string, cityName: string, cityId: string) => void;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
}

export default function CitySelector({
  currentState,
  currentCityName,
  currentCityId,
  onCityChange,
  showModal,
  setShowModal
}: CitySelectorProps) {
  // Main state fields inside the modal
  const [selectedState, setSelectedState] = useState(currentState);
  const [selectedCityId, setSelectedCityId] = useState(currentCityId);

  // Sync state values when modal is opened
  useEffect(() => {
    if (showModal) {
      setSelectedState(currentState);
      setSelectedCityId(currentCityId);
    }
  }, [showModal, currentState, currentCityId]);

  const states = Object.keys(STATES_AND_CITIES);
  const cities = STATES_AND_CITIES[selectedState as keyof typeof STATES_AND_CITIES] || [];

  const handleStateChange = (state: string) => {
    setSelectedState(state);
    const newCities = STATES_AND_CITIES[state as keyof typeof STATES_AND_CITIES] || [];
    if (newCities.length > 0) {
      setSelectedCityId(newCities[0].id);
    } else {
      setSelectedCityId('');
    }
  };

  const handleConfirm = () => {
    const matchedCity = cities.find(c => c.id === selectedCityId);
    if (selectedState && matchedCity) {
      onCityChange(selectedState, matchedCity.name, matchedCity.id);
      setShowModal(false);
    }
  };

  // Simulated GPS auto-locator
  const [isSimulatingLocation, setIsSimulatingLocation] = useState(false);
  const handleGPSLocation = () => {
    setIsSimulatingLocation(true);
    setTimeout(() => {
      const stateKeys = Object.keys(STATES_AND_CITIES);
      const randomState = stateKeys[Math.floor(Math.random() * stateKeys.length)];
      const citiesOfState = STATES_AND_CITIES[randomState as keyof typeof STATES_AND_CITIES];
      if (citiesOfState && citiesOfState.length > 0) {
        const randomCity = citiesOfState[Math.floor(Math.random() * citiesOfState.length)];
        setSelectedState(randomState);
        setSelectedCityId(randomCity.id);
      }
      setIsSimulatingLocation(false);
    }, 1000);
  };

  return (
    <div id="city-selector-root">
      {/* 2. Advanced Custom "Select Your City" Dropdown Selection Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              id="modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black"
            />

            {/* Modal Box */}
            <motion.div
              id="city-selector-modal"
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              className="relative w-full max-w-md bg-[#111632] border border-gray-800 rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] z-10"
            >
              {/* Header */}
              <div className="p-6 pb-4 border-b border-gray-800 flex justify-between items-center bg-[#111632]">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-white uppercase tracking-wide">
                    Select Your City
                  </h2>
                  <p className="text-xs text-gray-400 mt-0.5 font-semibold">Choose your state and neighborhood</p>
                </div>
                <button
                  id="close-modal-x"
                  onClick={() => setShowModal(false)}
                  className="w-8 h-8 rounded-full bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Content Form */}
              <div className="p-6 space-y-5 overflow-y-auto flex-1">
                
                {/* STATE SELECT BOX */}
                <div className="space-y-1.5">
                  <label className="text-[10px] sm:text-xs text-gray-400 font-extrabold tracking-wider uppercase block">
                    STATE
                  </label>
                  <div className="relative">
                    <select
                      id="modal-state-select"
                      value={selectedState}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full bg-[#1A1F3C] border-2 border-[#00D9FF] rounded-[18px] py-3.5 pl-5 pr-12 text-sm font-bold text-white focus:outline-none placeholder:text-gray-500 shadow-lg shadow-[#00d9ff]/5 appearance-none cursor-pointer"
                    >
                      {states.map((st) => (
                        <option key={st} value={st} className="bg-[#141829] text-white">
                          {st}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[#00D9FF] w-4 h-4 pointer-events-none" />
                  </div>
                </div>

                {/* CITY SELECT BOX */}
                <div className="space-y-1.5">
                  <label className="text-[10px] sm:text-xs text-gray-400 font-extrabold tracking-wider uppercase block">
                    CITY
                  </label>
                  <div className="relative">
                    <select
                      id="modal-city-select"
                      value={selectedCityId}
                      onChange={(e) => setSelectedCityId(e.target.value)}
                      disabled={!selectedState}
                      className="w-full bg-[#1A1F3C] border-2 border-gray-800 focus:border-[#00D9FF] rounded-[18px] py-3.5 pl-5 pr-12 text-sm font-bold text-white focus:outline-none transition-all appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {cities.map((ct) => (
                        <option key={ct.id} value={ct.id} className="bg-[#141829] text-white">
                          {ct.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4 pointer-events-none" />
                  </div>
                </div>

                {/* Simulated Auto Location Helper */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#00D9FF] animate-pulse" />
                    <span>Double points active in your city!</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleGPSLocation}
                    disabled={isSimulatingLocation}
                    className="text-[10px] font-black uppercase text-indigo-400 hover:text-[#00D9FF] flex items-center gap-1 transition-colors"
                  >
                    <Navigation className={`w-3 h-3 ${isSimulatingLocation ? 'animate-spin' : ''}`} />
                    <span>{isSimulatingLocation ? 'Locating...' : 'Use Current GPS'}</span>
                  </button>
                </div>

              </div>

              {/* Footer Buttons */}
              <div className="p-6 border-t border-gray-800 bg-[#0F132C] grid grid-cols-2 gap-3.5 shrink-0">
                <button
                  id="modal-cancel-btn"
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="w-full bg-transparent border border-gray-700 hover:bg-gray-800/40 text-white rounded-[18px] py-3.5 px-5 text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  id="modal-confirm-btn"
                  type="button"
                  onClick={handleConfirm}
                  disabled={!selectedState || !selectedCityId}
                  className="w-full bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-[18px] py-3.5 px-5 text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer text-center"
                >
                  Confirm
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
