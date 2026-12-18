# Input Assumptions & Validation Rules (Recorded Before Edits)

**Project:** Swynex Technologies — Web Development Internship (Curriculum V2 / Task 01)  
**Source Files Reviewed:** `input/practice-data.csv`, `input/data-dictionary.csv`, `input/mock-input.json`

## 1. Nature of Data
- All 24 records (`SERVICE-0001` through `SERVICE-0024`) are **synthetic practice data** for a simulated service booking website.
- No real customer records, client accounts, credentials, or production systems are involved.

## 2. Field-Level Assumptions & Constraints
1. **`service_id`** *(string, primary key)*
   - Preserved strictly as text (`SERVICE-XXXX`), never cast to an integer.
   - Must be non-empty and **unique** across all loaded records (since `name` repeats).
2. **`name`** *(string)*
   - Non-empty display label (`Sample A`, `Sample B`, `Sample C` in supplied data).
   - Repeating names are expected; disambiguation relies on `service_id`.
3. **`duration_min`** *(positive integer)*
   - Unit is **minutes** (`min`), per `data-dictionary.csv`.
   - Must be a finite number strictly greater than `0` (`> 0`).
4. **`price`** *(non-negative number)*
   - **Currency is NOT specified** in `data-dictionary.csv` or `practice-data.csv`.
   - The UI will **not** invent a currency symbol (such as `$` or `₹`); it renders the numeric value clearly labeled as `currency unspecified`.
   - Must be a finite number `>= 0`.
5. **`available_slot`** *(24-hour time string)*
   - **Timezone is NOT specified** in the input files.
   - Must match strict 24-hour `HH:MM` format (`00:00` through `23:59`).

## 3. Missing-Value & Error Handling Policy
- **No silent defaults:** Missing or blank fields (`""`, `null`, `undefined`) are **never** replaced silently with `0`, `"Unknown"`, or guessed values.
- Missing fields are surfaced explicitly in the UI as **`Not provided (missing)`** with a visible warning indicator (`Warning:`) so color alone is never relied upon.
- Constraint violations (e.g., negative `duration_min`, negative `price`, invalid `available_slot` such as `25:99`, empty/duplicate `service_id`) are **rejected from valid booking results** and reported in a visible validation alert panel with exact row and reason details.
