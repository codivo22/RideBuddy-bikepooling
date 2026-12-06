import { DirectionsRenderer, DirectionsService, GoogleMap, LoadScript, Marker as GoogleMarker, Polyline as GooglePolyline } from '@react-google-maps/api';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';

const defaultPosition = [29.9497, 76.8236];
const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

function FitRoute({ points }) {
  const map = useMap();
  useEffect(() => { if (points.length === 2) map.fitBounds(points, { padding: [28, 28] }); }, [map, points]);
  return null;
}

function GoogleRouteMap({ points }) {
  const [directions, setDirections] = useState(null);
  const center = points[0] || defaultPosition;
  const mapCenter = { lat: center[0], lng: center[1] };
  const bounds = points.length === 2 ? new window.google.maps.LatLngBounds(
    { lat: points[0][0], lng: points[0][1] }, { lat: points[1][0], lng: points[1][1] }
  ) : null;
  return <GoogleMap mapContainerClassName="google-route-map" center={mapCenter} zoom={13} onLoad={(map) => bounds && map.fitBounds(bounds, 44)} options={{ streetViewControl: false, mapTypeControl: false, fullscreenControl: false }}>
    {points.length === 2 && !directions && <DirectionsService options={{ origin: { lat: points[0][0], lng: points[0][1] }, destination: { lat: points[1][0], lng: points[1][1] }, travelMode: 'DRIVING' }} callback={(result, status) => { if (status === 'OK') setDirections(result); }} />}
    {points.map((point, index) => <GoogleMarker position={{ lat: point[0], lng: point[1] }} key={`${point[0]}-${index}`} label={index === 0 ? 'A' : 'B'} />)}
    {directions ? <DirectionsRenderer directions={directions} options={{ suppressMarkers: true, polylineOptions: { strokeColor: '#0a8d68', strokeOpacity: .9, strokeWeight: 5 } }} /> : points.length === 2 && <GooglePolyline path={points.map(([lat, lng]) => ({ lat, lng }))} options={{ strokeColor: '#0a8d68', strokeOpacity: .9, strokeWeight: 5 }} />}
  </GoogleMap>;
}

export default function MapPreview({ source, destination }) {
  const points = [source, destination].filter((place) => place?.coordinates?.length === 2).map((place) => [place.coordinates[1], place.coordinates[0]]);
  const center = points[0] || defaultPosition;
  if (googleMapsKey) return <div className="map-preview google-map-preview"><LoadScript googleMapsApiKey={googleMapsKey}><GoogleRouteMap points={points} /></LoadScript>{points.length < 2 && <p className="map-hint">Choose suggested locations to preview your route.</p>}</div>;
  return <div className="map-preview">
    <MapContainer center={center} zoom={13} scrollWheelZoom={false} aria-label="Route map">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {points.map((point, index) => <Marker position={point} key={`${point[0]}-${index}`} />)}
      {points.length === 2 && <><Polyline positions={points} pathOptions={{ color: '#e96d45', weight: 4 }} /><FitRoute points={points} /></>}
    </MapContainer>
    {points.length < 2 && <p className="map-hint">Choose suggested locations to preview your route.</p>}
  </div>;
}
