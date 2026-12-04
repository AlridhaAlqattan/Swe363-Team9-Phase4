import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight, FiSearch } from "react-icons/fi";
import { useReporter } from "../context/useReporter.js";
import { EmptyState, Pagination } from "../components/UI.jsx";

const PAGE_SIZE = 5;

export default function BuildingSelection() {
  // Buildings come from the database (managed by administrators).
  const { buildings } = useReporter();
  const categories = [
    ...new Set(buildings.map((building) => building.category)),
  ].sort();

  // 1. State variables
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(1);

  // 2. Search and filtering
  const searchTerm = search.trim().toLowerCase();

  const filteredBuildings = buildings
    .filter((building) => {
      const matchesSearch =
        building.name.toLowerCase().includes(searchTerm) ||
        building.number.toLowerCase().includes(searchTerm);

      const matchesCategory =
        category === "all" || building.category === category;

      return matchesSearch && matchesCategory;
    })

    // 3. Sorting
    .sort((first, second) =>
      first[sortBy].localeCompare(second[sortBy], undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );

  // 4. Pagination
  const currentPage = Math.min(page, Math.max(1, Math.ceil(filteredBuildings.length / PAGE_SIZE)));
  const visibleBuildings = filteredBuildings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // 5. Handle search changes
  function changeSearch(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  // 6. Handle category changes
  function changeCategory(event) {
    setCategory(event.target.value);
    setPage(1);
  }

  // 7. Handle sorting changes
  function changeSort(event) {
    setSortBy(event.target.value);
    setPage(1);
  }

  return (
    <div className="page-width page-top">
      <div className="page-heading">
        <span className="eyebrow">NEW REPORT · STEP 1 OF 2</span>
        <h1>Choose a building</h1>
        <p>Find the location of your maintenance issue.</p>
      </div>

      <section className="table-card" aria-label="Buildings">
        <div className="filter-row">
          {/* Search */}
          <label className="search-field">
            <FiSearch aria-hidden="true" />

            <span className="sr-only">Search buildings by name or number</span>

            <input
              type="search"
              placeholder="Search name or number"
              value={search}
              onChange={changeSearch}
            />
          </label>

          {/* Category Filter */}
          <label className="select-wrap">
            <span className="sr-only">Filter buildings by category</span>

            <select value={category} onChange={changeCategory}>
              <option value="all">All categories</option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          {/* Sorting */}
          <label className="select-wrap">
            <span className="sr-only">Sort buildings</span>

            <select value={sortBy} onChange={changeSort}>
              <option value="name">Sort by name (A–Z)</option>

              <option value="number">Sort by number (ascending)</option>
            </select>
          </label>

          {/* Number of results */}
          <span className="result-count" role="status">
            {filteredBuildings.length} of {buildings.length} buildings
          </span>
        </div>

        {/* Building Table */}

        {filteredBuildings.length === 0 ? (
          <EmptyState
            title="No buildings found"
            message="Try another name, building number, or category."
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Building</th>
                  <th>Number</th>
                  <th>Category</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {visibleBuildings.map((building) => (
                  <tr key={building.id}>
                    <td data-label="Building">{building.name}</td>

                    <td data-label="Number">{building.number}</td>

                    <td data-label="Category">
                      <span className="category-badge">
                        {building.category}
                      </span>
                    </td>

                    <td data-label="Action">
                      <Link
                        className="action-link"
                        to={`/reporter/new/buildings/${building.id}`}
                      >
                        Report here
                        <FiArrowRight aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <Pagination
          current={currentPage}
          total={filteredBuildings.length}
          pageSize={PAGE_SIZE}
          onChange={setPage}
          label="buildings"
        />
      </section>

      {/* Back Button */}
      <div className="below-card-actions">
        <Link className="btn btn-secondary" to="/reporter/new">
          <FiArrowLeft aria-hidden="true" />
          Back
        </Link>
      </div>
    </div>
  );
}
