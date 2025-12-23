import React, { useState } from "react";

export interface FiltersState {
  location: string;
  minPrice: string;
  maxPrice: string;
  beds: string;
  baths: string;
  propertyType: string;
  search: string;
}

interface Props {
  initialFilters: FiltersState;
  onApply: (filters: FiltersState) => void;
}

const SearchFilters: React.FC<Props> = ({ initialFilters, onApply }) => {
  const [filters, setFilters] = useState<FiltersState>(initialFilters);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onApply(filters);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-lg shadow-sm mb-4"
    >
      <input
        name="location"
        value={filters.location}
        onChange={handleChange}
        placeholder="Location (city, neighborhood)"
        className="border rounded px-3 py-2 text-sm"
      />
      <input
        name="search"
        value={filters.search}
        onChange={handleChange}
        placeholder="Keyword search"
        className="border rounded px-3 py-2 text-sm"
      />
      <select
        name="propertyType"
        value={filters.propertyType}
        onChange={handleChange}
        className="border rounded px-3 py-2 text-sm"
      >
        <option value="">Any type</option>
        <option value="house">House</option>
        <option value="condo">Condo</option>
        <option value="townhouse">Townhouse</option>
      </select>

      <input
        name="minPrice"
        value={filters.minPrice}
        onChange={handleChange}
        placeholder="Min price"
        className="border rounded px-3 py-2 text-sm"
      />
      <input
        name="maxPrice"
        value={filters.maxPrice}
        onChange={handleChange}
        placeholder="Max price"
        className="border rounded px-3 py-2 text-sm"
      />
      <div className="flex gap-2">
        <input
          name="beds"
          value={filters.beds}
          onChange={handleChange}
          placeholder="Beds"
          className="border rounded px-3 py-2 text-sm w-1/2"
        />
        <input
          name="baths"
          value={filters.baths}
          onChange={handleChange}
          placeholder="Baths"
          className="border rounded px-3 py-2 text-sm w-1/2"
        />
      </div>

      <button
        type="submit"
        className="md:col-span-3 inline-flex justify-center px-4 py-2 text-sm font-medium rounded-md bg-gray-900 text-white hover:bg-black"
      >
        Apply Filters
      </button>
    </form>
  );
};

export default SearchFilters;
