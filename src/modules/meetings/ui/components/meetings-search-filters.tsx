import { useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useMeetingsFilters } from "../../hooks/use-meetings-filter";

export const MeetingsSearchFilter = () => {
  const [filters, setFilters] = useMeetingsFilters();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="size-9 shrink-0 sm:hidden"
        onClick={() => setIsMobileSearchOpen(true)}
        aria-label="Open search"
      >
        <SearchIcon className="size-4" />
      </Button>

      <div
        className={cn(
          "relative",
          !isMobileSearchOpen && "hidden sm:block"
        )}
      >
        <Input
          placeholder="Filter by name"
          className="h-9 bg-white w-[170px] sm:w-[200px] pl-7 pr-8"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          onBlur={() => {
            if (!filters.search) setIsMobileSearchOpen(false);
          }}
          autoFocus={isMobileSearchOpen}
        />
        <SearchIcon className="size-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <button
          type="button"
          className="sm:hidden absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground"
          onClick={() => {
            setFilters({ search: "" });
            setIsMobileSearchOpen(false);
          }}
          aria-label="Close search"
        >
          <XIcon className="size-4" />
        </button>
      </div>
    </div>
  );
};
