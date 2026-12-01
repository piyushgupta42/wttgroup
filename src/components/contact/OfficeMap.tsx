"use client";

import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map,
  useMap,
} from "@vis.gl/react-google-maps";

import {
  MapPin,
  Navigation,
  Phone,
} from "lucide-react";

import { useEffect } from "react";
import { motion } from "framer-motion";

export interface Office {
  id: string;
  wtt: string;
  city: string;
  country: string;
  address: string;
  lat: number | null;
  lng: number | null;
  phone?: string;
  email?: string;
  mapUrl?: string;
}

interface OfficeMapProps {
  offices: Office[];
  selectedOffice: Office | null;
  onSelectOffice: (office: Office | null) => void;
}

function hasCoordinates(office: Office): boolean {
  return (
    typeof office.lat === "number" &&
    typeof office.lng === "number" &&
    Number.isFinite(office.lat) &&
    Number.isFinite(office.lng)
  );
}

function MapController({
  selectedOffice,
}: {
  selectedOffice: Office | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !selectedOffice || !hasCoordinates(selectedOffice)) {
      return;
    }

    map.panTo({
      lat: selectedOffice.lat as number,
      lng: selectedOffice.lng as number,
    });

    map.setZoom(11);
  }, [map, selectedOffice]);

  return null;
}

function FitAllOffices({ offices }: { offices: Office[] }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const officesWithCoordinates = offices.filter(hasCoordinates);

    if (officesWithCoordinates.length === 0) return;

    if (officesWithCoordinates.length === 1) {
      const office = officesWithCoordinates[0];

      map.setCenter({
        lat: office.lat as number,
        lng: office.lng as number,
      });

      map.setZoom(11);
      return;
    }

    const bounds = new google.maps.LatLngBounds();

    officesWithCoordinates.forEach((office) => {
      bounds.extend({
        lat: office.lat as number,
        lng: office.lng as number,
      });
    });

    map.fitBounds(bounds, 70);
  }, [map, offices]);

  return null;
}

function OfficeMarker({
  office,
  index,
  selected,
  onClick,
}: {
  office: Office;
  index: number;
  selected: boolean;
  onClick: () => void;
}) {
  if (!hasCoordinates(office)) return null;

  return (
    <AdvancedMarker
      position={{
        lat: office.lat as number,
        lng: office.lng as number,
      }}
      onClick={onClick}
      title={`${office.city} WTT Office`}
    >
      <button
        type="button"
        aria-label={`View ${office.city} office`}
        className="group relative outline-none"
      >
        <motion.span
          animate={{
            scale: selected ? [1, 1.8, 1] : 1,
            opacity: selected ? [0.4, 0, 0.4] : 0,
          }}
          transition={{
            duration: 2,
            repeat: selected ? Infinity : 0,
          }}
          className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#007aff]"
        />

        <motion.span
          animate={{
            y: selected ? [0, -4, 0] : 0,
          }}
          transition={{
            duration: 1.8,
            repeat: selected ? Infinity : 0,
            ease: "easeInOut",
          }}
          className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-xl transition-all ${
            selected
              ? "border-white bg-[#007aff] shadow-[0_0_30px_rgba(0,122,255,.7)]"
              : "border-white/80 bg-[#050509] group-hover:bg-[#007aff]"
          }`}
        >
          <MapPin
            size={17}
            className="text-white"
            fill={selected ? "white" : "transparent"}
          />

          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[7px] font-black text-black">
            {index + 1}
          </span>
        </motion.span>
      </button>
    </AdvancedMarker>
  );
}

export default function OfficeMap({
  offices,
  selectedOffice,
  onSelectOffice,
}: OfficeMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId =
    process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID";

  const officesWithCoordinates = offices.filter(hasCoordinates);

  if (!apiKey) {
    return (
      <div className="flex h-full min-h-[400px] items-center justify-center bg-[#0a0a0d] p-8 text-center">
        <div>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#007aff]/10 text-[#007aff]">
            <MapPin size={22} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-white">
            Google Maps API key required
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-white/40">
            Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env.local file.
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="relative h-full min-h-[400px] w-full overflow-hidden bg-[#0b0b0f]">
        <Map
          defaultCenter={{
            lat: 21.5,
            lng: 79,
          }}
          defaultZoom={5}
          mapId={mapId}
          gestureHandling="cooperative"
          disableDefaultUI
          zoomControl
          streetViewControl={false}
          fullscreenControl={false}
          mapTypeControl={false}
          clickableIcons={false}
          keyboardShortcuts
          reuseMaps
          style={{
            width: "100%",
            height: "100%",
          }}
        >
          <FitAllOffices offices={officesWithCoordinates} />

          <MapController selectedOffice={selectedOffice} />

          {officesWithCoordinates.map((office, index) => (
            <OfficeMarker
              key={office.id}
              office={office}
              index={index}
              selected={selectedOffice?.id === office.id}
              onClick={() => onSelectOffice(office)}
            />
          ))}

          {selectedOffice && hasCoordinates(selectedOffice) && (
            <InfoWindow
              position={{
                lat: selectedOffice.lat as number,
                lng: selectedOffice.lng as number,
              }}
              onCloseClick={() => onSelectOffice(null)}
              pixelOffset={[0, -10]}
            >
              <div className="min-w-[230px] p-1 text-[#050509]">
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="mt-1 text-lg font-black">
                      {selectedOffice.wtt} {selectedOffice.city}
                    </h3>
                  </div>

                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#007aff]/10 text-[#007aff]">
                    <MapPin size={14} />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin
                      size={13}
                      className="mt-0.5 shrink-0 text-[#007aff]"
                    />

                    <p className="text-xs leading-5 text-[#050509]">
                      {selectedOffice.address}
                    </p>
                  </div>

                  {selectedOffice.phone && (
                    <div className="flex items-center gap-2">
                      <Phone
                        size={13}
                        className="shrink-0 text-[#007aff]"
                      />

                      <a
                        href={`tel:${selectedOffice.phone}`}
                        className="text-xs font-semibold"
                      >
                        {selectedOffice.phone}
                      </a>
                    </div>
                  )}
                </div>

                <a
                  href={
                    selectedOffice.mapUrl ||
                    `https://www.google.com/maps/dir/?api=1&destination=${selectedOffice.lat},${selectedOffice.lng}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-[#050509] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#007aff]"
                >
                  <Navigation size={12} />
                  Get Directions
                </a>
              </div>
            </InfoWindow>
          )}
        </Map>

        {/* TOP LEFT MAP STATUS */}

        <div className="pointer-events-none absolute left-5 top-5 z-10">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#050509]/70 px-3 py-2 backdrop-blur-xl">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#007aff] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#007aff]" />
            </span>

            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/60">
              WTT Live Network
            </span>
          </div>
        </div>

        {/* BOTTOM MAP CITIES */}

        <div className="absolute bottom-5 left-5 right-5 z-10">
          {offices.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {offices.map((office) => {
                const active = selectedOffice?.id === office.id;

                return (
                  <button
                    key={office.id}
                    type="button"
                    onClick={() => onSelectOffice(office)}
                    className={`shrink-0 rounded-full border px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] backdrop-blur-xl transition ${
                      active
                        ? "border-[#007aff] bg-[#007aff] text-white"
                        : "border-white/10 bg-[#050509]/70 text-white/50 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {office.city}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-full border border-white/10 bg-[#050509]/70 px-4 py-3 text-center text-[10px] text-white/60 backdrop-blur-xl">
              No active office locations available.
            </p>
          )}
        </div>

        {offices.length > 0 && officesWithCoordinates.length === 0 && (
          <div className="absolute left-5 right-5 top-1/2 z-10 -translate-y-1/2 rounded-xl border border-white/10 bg-[#050509]/80 p-4 text-center text-xs text-white/70 backdrop-blur-xl">
            Office locations are loaded, but map coordinates have not been
            configured yet.
          </div>
        )}
      </div>
    </APIProvider>
  );
}