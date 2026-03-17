"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Card, CardContent, Button } from "@repo/ui";
import {
  MapPin,
  Globe,
  DollarSign,
  Users,
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import type { SchoolProfile, SchoolEquivalency } from "@/app/actions/school-profile";
import { getSchoolEquivalenciesPaginated, searchSchoolEquivalencies } from "@/app/actions/school-profile";

interface Props {
  school: SchoolProfile;
  studentSchool?: {
    id: string;
    name: string;
    latitude: number | null;
    longitude: number | null;
  } | null;
  initialEquivalencies: SchoolEquivalency[];
  totalEquivalencies: number;
  mapboxToken: string;
}

export default function SchoolProfileClient({
  school,
  studentSchool,
  initialEquivalencies,
  totalEquivalencies,
  mapboxToken,
}: Props) {
  const [equivalencies, setEquivalencies] = useState<SchoolEquivalency[]>(initialEquivalencies);
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SchoolEquivalency[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasMore = equivalencies.length < totalEquivalencies;
  const displayedEquivalencies = searchResults !== null ? searchResults : equivalencies;

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!value.trim()) {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(() => {
      startTransition(async () => {
        const result = await searchSchoolEquivalencies(school.id, value.trim());
        setSearchResults(result.error ? [] : result.data);
        setIsSearching(false);
      });
    }, 300);
  };

  const handleLoadMore = () => {
    startTransition(async () => {
      const nextPage = page + 1;
      const result = await getSchoolEquivalenciesPaginated(school.id, nextPage, 20);
      if (!result.error && result.data.length > 0) {
        setEquivalencies((prev) => [...prev, ...result.data]);
        setPage(nextPage);
      }
    });
  };
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapboxToken || !school.latitude || !school.longitude || !mapContainerRef.current) return;

    let map: any;

    async function initMap() {
      try {
        const mapboxgl = (await import("mapbox-gl")).default;
        // Inject mapbox CSS via link tag
        if (!document.getElementById("mapbox-css")) {
          const link = document.createElement("link");
          link.id = "mapbox-css";
          link.rel = "stylesheet";
          link.href = "https://api.mapbox.com/mapbox-gl-js/v3.9.4/mapbox-gl.css";
          document.head.appendChild(link);
        }

        mapboxgl.accessToken = mapboxToken;

        const hasStudentLocation = studentSchool?.latitude != null && studentSchool?.longitude != null;

        map = new mapboxgl.Map({
          container: mapContainerRef.current!,
          style: "mapbox://styles/mapbox/light-v11",
          center: [school.longitude!, school.latitude!],
          zoom: hasStudentLocation ? 6 : 13,
          interactive: true,
        });

        map.addControl(new mapboxgl.NavigationControl(), "top-right");

        // Target School Marker
        const el = document.createElement("div");
        el.className = "school-marker";
        el.style.width = "36px";
        el.style.height = "36px";
        el.style.borderRadius = "50%";
        el.style.background = "linear-gradient(135deg, #6366f1, #a855f7)";
        el.style.border = "3px solid white";
        el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.2)";
        el.title = school.name;

        new mapboxgl.Marker(el)
          .setLngLat([school.longitude!, school.latitude!])
          .addTo(map);

        // Map interactions for routing and bounding if student school is available
        if (hasStudentLocation) {
          map.on("load", () => {
            const bounds = new mapboxgl.LngLatBounds()
              .extend([school.longitude!, school.latitude!])
              .extend([studentSchool.longitude!, studentSchool.latitude!]);
              
            map.fitBounds(bounds, { padding: 80, maxZoom: 14 });

            // Student marker (smaller, different styling)
            const studentEl = document.createElement("div");
            studentEl.className = "student-marker";
            studentEl.style.width = "28px";
            studentEl.style.height = "28px";
            studentEl.style.borderRadius = "50%";
            studentEl.style.background = "#fff";
            studentEl.style.border = "3px solid #64748b";
            studentEl.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
            studentEl.title = studentSchool.name;

            new mapboxgl.Marker({ element: studentEl })
              .setLngLat([studentSchool.longitude!, studentSchool.latitude!])
              .addTo(map);

            // Connect them with a line
            map.addSource("route", {
              type: "geojson",
              data: {
                type: "Feature",
                properties: {},
                geometry: {
                  type: "LineString",
                  coordinates: [
                    [studentSchool.longitude!, studentSchool.latitude!],
                    [school.longitude!, school.latitude!],
                  ],
                },
              },
            });

            map.addLayer({
              id: "route",
              type: "line",
              source: "route",
              layout: {
                "line-join": "round",
                "line-cap": "round",
              },
              paint: {
                "line-color": "#a855f7",
                "line-width": 2,
                "line-dasharray": [2, 2],
                "line-opacity": 0.6,
              },
            });
          });
        }
      } catch (e) {
        console.error("Mapbox failed to load:", e);
      }
    }

    initMap();

    return () => {
      if (map) map.remove();
    };
  }, [mapboxToken, school.latitude, school.longitude]);

  const institutionType =
    school.institution_level === 1
      ? "4-Year University"
      : school.institution_level === 2
      ? "2-Year College"
      : school.institution_level === 3
      ? "Less than 2-Year"
      : "Institution";

  // Calculate distance if both available
  let distanceMiles: number | null = null;
  if (school.latitude && school.longitude && studentSchool?.latitude && studentSchool?.longitude) {
    const lat1 = school.latitude;
    const lon1 = school.longitude;
    const lat2 = studentSchool.latitude;
    const lon2 = studentSchool.longitude;
    
    // Haversine formula
    const R = 3958.8; // Earth radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      0.5 - Math.cos(dLat)/2 + 
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      (1 - Math.cos(dLon))/2;
    distanceMiles = R * 2 * Math.asin(Math.sqrt(a));
  }

  return (
    <div className="p-6 md:p-8 pt-8 md:pt-12 max-w-5xl mx-auto w-full space-y-6">
      {/* Back */}
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explorer
      </Link>

      {/* Header Card */}
      <Card className="border-2 border-slate-100 rounded-2xl overflow-hidden relative">
        {/* Distance Overlay */}
        {distanceMiles !== null && (
          <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/50 shadow-sm flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs font-bold text-slate-700">
              {Math.round(distanceMiles)} miles from {studentSchool?.name}
            </span>
          </div>
        )}

        {/* Map */}
        {school.latitude && school.longitude && mapboxToken ? (
          <div ref={mapContainerRef} className="w-full h-[280px]" />
        ) : (
          <div className="w-full h-[200px] bg-gradient-to-br from-primary/10 via-purple-50 to-slate-50 flex items-center justify-center">
            <MapPin className="w-12 h-12 text-primary/30" />
          </div>
        )}

        <CardContent className="p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                  {school.name}
                </h1>
                {school.is_supported && (
                  <span className="text-[10px] font-black text-green-600 bg-green-50 px-2 py-1 rounded-lg uppercase border border-green-100">
                    Supported
                  </span>
                )}
              </div>

              {school.city && (
                <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {school.city}, {school.state}
                </div>
              )}

              <p className="text-sm font-bold text-slate-400 mt-1">{institutionType}</p>
              {school.online_only && (
                <span className="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-0.5 rounded-md mt-1 inline-block">
                  Online Only
                </span>
              )}
            </div>

            {school.website && (
              <a
                href={school.website.startsWith("http") ? school.website : `https://${school.website}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" className="rounded-xl font-bold shrink-0">
                  <Globe className="w-4 h-4 mr-2" />
                  Visit Website
                </Button>
              </a>
            )}
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            {/* Cost per Credit */}
            <MetricCard
              icon={<DollarSign className="w-4 h-4" />}
              label="Cost/Credit (In-State)"
              value={school.cost_per_credit_in_state != null ? `$${school.cost_per_credit_in_state.toFixed(0)}` : null}
            />
            <MetricCard
              icon={<DollarSign className="w-4 h-4" />}
              label="Cost/Credit (Out-of-State)"
              value={school.cost_per_credit_out_of_state != null ? `$${school.cost_per_credit_out_of_state.toFixed(0)}` : null}
            />
            {/* Admission Rate */}
            <MetricCard
              icon={<GraduationCap className="w-4 h-4" />}
              label="Admission Rate"
              value={school.admission_rate != null ? `${(school.admission_rate * 100).toFixed(0)}%` : null}
            />
            {/* Student Size */}
            <MetricCard
              icon={<Users className="w-4 h-4" />}
              label="Student Body"
              value={school.student_size != null ? school.student_size.toLocaleString() : null}
            />
          </div>

          {/* Tuition */}
          {(school.tuition_in_state || school.tuition_out_of_state) && (
            <div className="flex gap-4 pt-2">
              {school.tuition_in_state && (
                <div className="text-sm">
                  <span className="font-bold text-slate-400">In-State Tuition: </span>
                  <span className="font-black text-slate-700">${school.tuition_in_state.toLocaleString()}</span>
                </div>
              )}
              {school.tuition_out_of_state && (
                <div className="text-sm">
                  <span className="font-bold text-slate-400">Out-of-State: </span>
                  <span className="font-black text-slate-700">${school.tuition_out_of_state.toLocaleString()}</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Equivalencies at this school */}
      {(equivalencies.length > 0 || searchQuery) && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <h2 className="text-xl font-black text-slate-800 shrink-0">
              Transfer Equivalencies ({totalEquivalencies})
            </h2>
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-sm font-medium border-2 border-slate-100 rounded-xl bg-white focus:outline-none focus:border-primary/30 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => handleSearchChange("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {isSearching && (
            <p className="text-sm font-bold text-slate-400">Searching...</p>
          )}

          <div className="space-y-2">
            {displayedEquivalencies.map((eq) => (
              <Card key={eq.equivalency_id} className="border-2 border-slate-100 rounded-xl hover:border-slate-200 transition-all">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-sm">
                      {eq.source_code}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {eq.source_title || "Course"}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-primary/5 rounded-lg flex items-center justify-center shrink-0 border border-primary/10">
                    <ArrowRight className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-primary text-sm">
                      {eq.target_code}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {eq.target_title || "Course"} · {eq.target_school_name}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
            {searchResults !== null && searchResults.length === 0 && !isSearching && (
              <p className="text-sm font-bold text-slate-400 py-4 text-center">
                No courses found matching &quot;{searchQuery}&quot;
              </p>
            )}
          </div>

          {/* Pagination — hidden while searching */}
          {!searchQuery && hasMore && (
            <div className="pt-4 flex justify-center">
              <Button
                variant="outline"
                className="rounded-xl font-bold border-2"
                onClick={handleLoadMore}
                disabled={isPending}
              >
                {isPending ? "Loading..." : "Load More"}
              </Button>
            </div>
          )}
        </div>
      )}

      {equivalencies.length === 0 && (
        <Card className="border-2 border-slate-100 rounded-2xl">
          <CardContent className="p-8 text-center">
            <p className="text-sm font-bold text-slate-400">
              No equivalencies found for this school.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// --- Metric Card ---
function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
}) {
  return (
    <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
      <div className="flex items-center gap-1.5 text-slate-400 mb-1">
        {icon}
        <span className="text-[10px] font-black uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-lg font-black text-slate-700">
        {value || <span className="text-slate-300">N/A</span>}
      </p>
    </div>
  );
}
