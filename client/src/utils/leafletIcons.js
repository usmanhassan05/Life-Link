import L from 'leaflet';

/**
 * Custom Leaflet SVG DivIcons to avoid Vite asset bundling 404s
 */

// Donor Pin Icon (Red / Brand)
export const createDonorMarkerIcon = (bloodGroup = 'O+') => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        position: relative;
        width: 36px;
        height: 36px;
        background: #dc2626;
        border: 2.5px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 4px 10px rgba(220, 38, 38, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <span style="
          transform: rotate(45deg);
          color: white;
          font-weight: 900;
          font-size: 11px;
          letter-spacing: -0.5px;
        ">${bloodGroup}</span>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  });
};

// Hospital Pin Icon (Blue / Urgency)
export const createHospitalMarkerIcon = (urgency = 'urgent') => {
  const bg = urgency === 'critical' ? '#dc2626' : urgency === 'urgent' ? '#ea580c' : '#2563eb';
  return L.divIcon({
    className: 'custom-hospital-marker',
    html: `
      <div style="
        position: relative;
        width: 38px;
        height: 38px;
        background: ${bg};
        border: 2.5px solid white;
        border-radius: 50%;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 14px;
      ">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 6v12M6 12h12" />
        </svg>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 38],
    popupAnchor: [0, -38]
  });
};

// User Location Pin (Emerald)
export const createUserLocationIcon = () => {
  return L.divIcon({
    className: 'custom-user-marker',
    html: `
      <div style="
        width: 20px;
        height: 20px;
        background: #10b981;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.35);
      "></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  });
};
