<<<<<<< HEAD
# Grow Me - Artworks Selection App

This project implements a paginated data table for the Art Institute of Chicago API with a specific focus on **Safe Custom Selection Logic**.

## ✅ Selection Logic Explanation

We utilize a **Safe Custom Selection Model** that prioritizes application stability and API compliance.

### Core Principle

> **“We do not fetch data to satisfy selection; we store selection intent and apply it only to rows that are naturally rendered through pagination.”**

### Step-by-Step Workflow

1.  **State Maintenance**:
    - We maintain only `selectedIds` (a Set of numbers) and a `selectTarget` (number).
    - We do **not** store row objects, page data, or cached pages.

2.  **Data Fetching Rule**:
    - We fetch **only the current page** and **only on page change**.
    - `fetch(/api/artworks?page=${page})` ensures strictly one API call at a time.

3.  **Individual Row Selection**:
    - Clicking a checkbox adds the `row.id` to the `selectedIds` set.
    - Deselecting removes it. This is purely ID-based and page-independent.

4.  **Persistent Selection**:
    - When the page changes, data is refetched.
    - We simply check if the incoming `row.id` exists in our `selectedIds` set to mark it as selected.
    - This ensures selection persists naturally without cross-page storage.

5.  **Custom "Select N Rows" Feature**:
    - **User Action**: When a user inputs `N`, we save the _intent_ (`setSelectTarget(N)`). We do **not** trigger API calls.
    - **Application**: When a page loads, an effect checks if more selections are needed (`target - current`).
    - It selects available rows **only from the current page**.
    - It stops immediately when the target is reached.

---

## ❌ Comparison with Rejected Logic

We strictly avoided the "Loop and Fetch" pattern which is unsafe for this type of assignment.

| Aspect               | Rejected Logic (Unsafe) ❌                  | Our Logic (Safe) ✅                     |
| :------------------- | :------------------------------------------ | :-------------------------------------- |
| **API Calls**        | Chain-fetches multiple pages automatically  | Single fetch per page (User controlled) |
| **Data Storage**     | Stores rows from pages the user hasn't seen | Stores only selected IDs                |
| **Selection Method** | Aggressively collects data to meet count    | Applies a rule to visible data          |
| **Memory Usage**     | Grows with `N` (could crash with large N)   | Constant (IDs only)                     |
| **Prefetching**      | Yes (violates constraints)                  | **Never**                               |

### Why the Rejected Logic was Avoided

The rejected pattern loops through API pages (`while collected < count`) to find rows. This is a direct violation of standard pagination rules because it:

1.  Floods the API with requests.
2.  Stores data from pages the user technically never visited.
3.  Mixes the concern of "Pagination" with "Selection".

**Our approach results in a deterministic, memory-safe application that respects the API limits.**
=======
# grow-Me
 React application with a data table that displays artwork data from the Art Institute of Chicago API with server-side pagination and persistent row selection.Required Resources
>>>>>>> 6d9ae64911de017a6bc73957d6abf5ae0e8dc8eb
