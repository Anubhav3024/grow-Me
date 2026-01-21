import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { DataTable } from "primereact/datatable";

import { Column } from "primereact/column";
import { OverlayPanel } from "primereact/overlaypanel";
import { InputNumber } from "primereact/inputnumber";
import type { InputNumberValueChangeEvent } from "primereact/inputnumber";
import { Button } from "primereact/button";
import { Paginator } from "primereact/paginator";
import type { PaginatorPageChangeEvent } from "primereact/paginator";

interface Artwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

interface ApiArtwork {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string;
  date_start: number;
  date_end: number;
}

export default function ArtworksTable() {
  const [products, setProducts] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [rowSelectCount, setRowSelectCount] = useState<number | null>(null);

  // Pagination State
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 12,
    page: 1,
  });

  const op = useRef<OverlayPanel>(null);

  useEffect(() => {
    loadData(lazyParams.page);
  }, [lazyParams.page]);

  const loadData = async (pageToFetch: number) => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api.artic.edu/api/v1/artworks?page=${pageToFetch}`,
      );
      const data = await response.json();

      const artworks = data.data.map((item: ApiArtwork) => ({
        id: item.id,
        title: item.title,
        place_of_origin: item.place_of_origin,
        artist_display: item.artist_display,
        inscriptions: item.inscriptions,
        date_start: item.date_start,
        date_end: item.date_end,
      }));

      setProducts(artworks);
      setTotalRecords(data.pagination.total);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const onPage = (event: PaginatorPageChangeEvent) => {
    const first = event.first;
    const rows = event.rows;
    const page = event.page + 1;
    setLazyParams({ first, rows, page });
  };

  const selectedProducts = products.filter((p) => selectedIds.has(p.id));

  const onSelectionChange = (e: { value: Artwork[] }) => {
    const newSelectedRows: Artwork[] = e.value;
    const newSelectedIdsOnPage = new Set(newSelectedRows.map((r) => r.id));
    const updatedSelectedIds = new Set(selectedIds);

    products.forEach((p) => {
      if (newSelectedIdsOnPage.has(p.id)) {
        updatedSelectedIds.add(p.id);
      } else {
        updatedSelectedIds.delete(p.id);
      }
    });

    setSelectedIds(updatedSelectedIds);
  };

  // Safe Custom Selection Model
  const [selectTarget, setSelectTarget] = useState<number | null>(null);

  const onCustomSelectSubmit = () => {
    if (rowSelectCount) {
      setSelectTarget(rowSelectCount);
      op.current?.hide();
    }
  };

  useEffect(() => {
    if (selectTarget === null) return;

    const remaining = selectTarget - selectedIds.size;
    if (remaining <= 0) return;

    const newSelectedIds = new Set(selectedIds);
    let addedCount = 0;

    for (const row of products) {
      if (addedCount >= remaining) break;
      if (!newSelectedIds.has(row.id)) {
        newSelectedIds.add(row.id);
        addedCount++;
      }
    }

    if (addedCount > 0) {
      setSelectedIds(newSelectedIds);
    }
  }, [products, selectTarget, selectedIds]);

  const headerElement = document.querySelector("header");

  // Check for any potential invalid values and fallback to "NA"
  const valueBodyTemplate = (rowData: Artwork, options: { field: string }) => {
    const field = options.field as keyof Artwork;
    const value = rowData[field];

    if (value === null || value === undefined || value === "") {
      return "NA";
    }
    return value;
  };

  return (
    <>
      {headerElement &&
        createPortal(
          <div
            className="m-0 text-center flex justify-content-center align-items-center"
            style={{
              backgroundColor: "#9ca3af",
              color: "#1f2937",
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              padding: "1rem 0",
              borderBottom: "1px solid #e5e7eb",
              zIndex: 10,
            }}
          >
            <h2 className="m-0 text-center">Art Institute of Chicago -Data</h2>
          </div>,
          headerElement,
        )}

      <div className="card">
        <div
          style={{
            backgroundColor: "#f9fafb",
            padding: "0.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {/* Custom Selection Overlay */}
          <div>
            <Button
              type="button"
              icon="pi pi-chevron-down"
              label="Select Rows"
              onClick={(e) => op.current?.toggle(e)}
              className="absolute right-0"
              style={{ position: "relative" }}
            />
            <OverlayPanel ref={op}>
              <div className="flex flex-column gap-2 w-15rem">
                <small className="text-500 block mb-2">
                  Enter number of rows to select across all pages.
                </small>
                <div className="flex gap-2">
                  <InputNumber
                    inputId="row-count"
                    value={rowSelectCount}
                    onValueChange={(e: InputNumberValueChangeEvent) =>
                      setRowSelectCount(e.value ?? null)
                    }
                    min={0}
                    placeholder="Enter count"
                    className="flex-1"
                    style={{ marginRight: "35px" }}
                  />

                  <Button
                    label="Select"
                    onClick={onCustomSelectSubmit}
                    style={{
                      backgroundColor: "#3b82f6",
                      color: "#ffffff",
                      border: "none",
                    }}
                  />
                </div>
              </div>
            </OverlayPanel>
          </div>

          <div className="text-primary font-bold" style={{ color: "#374151" }}>
            Selected: {selectedIds.size} rows
          </div>
        </div>

        <DataTable
          value={products}
          lazy
          first={lazyParams.first}
          rows={lazyParams.rows}
          totalRecords={totalRecords}
          loading={loading}
          selection={selectedProducts}
          onSelectionChange={onSelectionChange}
          dataKey="id"
          tableStyle={{ minWidth: "50rem" }}
          scrollable
          scrollHeight="flex"
          stripedRows
          selectionMode="multiple"
        >
          <Column
            selectionMode="multiple"
            headerStyle={{ width: "3rem" }}
          ></Column>
          <Column
            field="title"
            header="Title"
            body={valueBodyTemplate}
          ></Column>
          <Column
            field="place_of_origin"
            header="Place of Origin"
            body={valueBodyTemplate}
          ></Column>
          <Column
            field="artist_display"
            header="Artist"
            body={valueBodyTemplate}
          ></Column>
          <Column
            field="inscriptions"
            header="Inscriptions"
            body={valueBodyTemplate}
          ></Column>
          <Column
            field="date_start"
            header="Date Start"
            body={valueBodyTemplate}
          ></Column>
          <Column
            field="date_end"
            header="Date End"
            body={valueBodyTemplate}
          ></Column>
        </DataTable>

        <Paginator
          first={lazyParams.first}
          rows={lazyParams.rows}
          totalRecords={totalRecords}
          onPageChange={onPage}
          rowsPerPageOptions={[12]}
          template="CurrentPageReport PrevPageLink PageLinks NextPageLink"
          className="justify-content-between p-paginator-bottom"
          style={{ backgroundColor: "transparent" }}
          currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
        />
      </div>
    </>
  );
}
