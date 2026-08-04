import { MapView } from '@/components/map/map-view';
import { SearchBar } from '@/components/search/search-bar';
import { FilterSidebar } from '@/components/filters/filter-sidebar';

export default function HomePage() {
  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-white z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-primary">RestaurantBook</h1>
            <div className="flex-1 max-w-2xl mx-8">
              <SearchBar />
            </div>
            <nav className="flex items-center gap-4">
              <a href="/login" className="text-sm font-medium hover:text-primary">
                Login
              </a>
              <a
                href="/register"
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
              >
                Sign Up
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Filters Sidebar */}
        <aside className="w-80 border-r bg-white overflow-y-auto">
          <FilterSidebar />
        </aside>

        {/* Map View */}
        <main className="flex-1">
          <MapView />
        </main>
      </div>
    </div>
  );
}
