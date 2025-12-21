interface EventFiltersProps {
  currentFilter: string | null;
  onFilterChange: (filter: string | null) => void;
}

const filters = [
  { value: null, label: 'Все' },
  { value: 'event', label: 'Мероприятия' },
  { value: 'discount', label: 'Скидки' },
  { value: 'group_buy', label: 'Совместные покупки' },
  { value: 'announcement', label: 'Объявления' },
];

export default function EventFilters({ currentFilter, onFilterChange }: EventFiltersProps) {
  return (
    <div className="mb-6">
      <label className="text-sm font-medium text-gray-700 mb-2 block">Тип события</label>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {filters.map(filter => (
          <button
            key={filter.value || 'all'}
            onClick={() => onFilterChange(filter.value)}
            className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${
              currentFilter === filter.value
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}
