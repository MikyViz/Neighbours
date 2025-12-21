import Link from 'next/link';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { MapPin, Calendar, Users, Tag } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  type: 'event' | 'discount' | 'group_buy' | 'announcement';
  eventDate?: string;
  address: string;
  distance?: number;
  imageUrl?: string;
  participantsCount: number;
  maxParticipants?: number;
  tags?: string[];
  creator: {
    displayName: string;
    photoURL?: string;
  };
  createdAt: string;
}

interface EventsFeedProps {
  events: Event[];
}

const typeLabels = {
  event: 'Мероприятие',
  discount: 'Скидка',
  group_buy: 'Совместная покупка',
  announcement: 'Объявление',
};

const typeColors = {
  event: 'bg-blue-100 text-blue-800',
  discount: 'bg-green-100 text-green-800',
  group_buy: 'bg-purple-100 text-purple-800',
  announcement: 'bg-gray-100 text-gray-800',
};

export default function EventsFeed({ events }: EventsFeedProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Событий поблизости не найдено</p>
        <p className="text-gray-400 mt-2">Попробуйте изменить фильтры или создайте свое событие</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {events.map(event => (
        <Link key={event.id} href={`/events/${event.id}`}>
          <div className="card hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col bg-white dark:bg-gray-800">
            {event.imageUrl && (
              <img
                src={event.imageUrl}
                alt={event.title}
                className="w-full h-48 object-cover rounded-t-lg -mt-6 -mx-6 mb-4"
              />
            )}
            
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 flex-1">
                {event.title}
              </h3>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${typeColors[event.type]} ml-2`}>
                {typeLabels[event.type]}
              </span>
            </div>

            <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-4">{event.description}</p>

            <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400 mt-auto">
              {event.eventDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(event.eventDate), 'd MMMM yyyy', { locale: ru })}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span className="line-clamp-1 flex-1">{event.address}</span>
                {typeof event.distance === 'number' && (
                  <span className="text-primary-600 dark:text-primary-400 font-medium">
                    {event.distance >= 1000
                      ? `${(event.distance / 1000).toFixed(1)} км`
                      : `${event.distance} м`}
                  </span>
                )}
              </div>

              {event.maxParticipants && (
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>
                    {event.participantsCount}/{event.maxParticipants} участников
                  </span>
                </div>
              )}

              {event.tags && event.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <Tag className="w-4 h-4" />
                  {event.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mt-4 pt-4 border-t dark:border-gray-700">
              {event.creator.photoURL ? (
                <img
                  src={event.creator.photoURL}
                  alt={event.creator.displayName}
                  className="w-6 h-6 rounded-full"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700" />
              )}
              <span className="text-xs text-gray-500 dark:text-gray-400">{event.creator.displayName}</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
