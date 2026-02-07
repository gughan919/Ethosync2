'use client';

import { useState, useRef, useEffect } from 'react';
import { LoadScript, Autocomplete } from '@react-google-maps/api';
import { MapPin } from 'lucide-react';

const libraries = ['places'];

export default function GooglePlacesAutocomplete({ onSelect, value }) {
    const [autocomplete, setAutocomplete] = useState(null);
    const [inputValue, setInputValue] = useState('');
    const inputRef = useRef(null);

    useEffect(() => {
        if (value) {
            setInputValue(value.description);
        } else {
            setInputValue('');
        }
    }, [value]);

    const onLoad = (autocompleteInstance) => {
        setAutocomplete(autocompleteInstance);
    };

    const onPlaceChanged = () => {
        if (autocomplete !== null) {
            const place = autocomplete.getPlace();

            if (place.geometry) {
                const location = {
                    description: place.formatted_address || place.name,
                    coordinates: {
                        lat: place.geometry.location.lat(),
                        lng: place.geometry.location.lng(),
                    },
                    placeId: place.place_id,
                };

                onSelect(location);
                setInputValue(location.description);
            }
        }
    };

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
        return (
            <div style={{
                padding: '1rem',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid #ef4444',
                borderRadius: '8px',
                color: '#ef4444',
            }}>
                <strong>⚠️ Google Maps API Key Missing</strong>
                <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                    Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file
                </p>
            </div>
        );
    }

    return (
        <LoadScript googleMapsApiKey={apiKey} libraries={libraries}>
            <Autocomplete onLoad={onLoad} onPlaceChanged={onPlaceChanged}>
                <div style={{ position: 'relative' }}>
                    <input
                        ref={inputRef}
                        type="text"
                        className="input-field"
                        placeholder="Start typing a location..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        style={{ paddingLeft: '2.5rem' }}
                    />
                    <MapPin
                        size={18}
                        style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)',
                        }}
                    />
                </div>
            </Autocomplete>
        </LoadScript>
    );
}
