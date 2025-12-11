import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import Layout from '@/components/Layout';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { 
  MapPin, 
  Calendar, 
  Users, 
  Clock,
  Tag,
  Loader2,
  MessageCircle,
  ArrowLeft,
  Edit,
  Trash2,
} from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  type: 'event' | 'discount' | 'group_buy' | 'announcement';
  eventDate?: string;
  address: string;
  latitude: number;
  longitude: number;
  imageUrl?: string;
  participantsCount: number;
  maxParticipants?: number;
  tags?: string[];
  creator: {
    id: string;
    displayName: string;
    photoURL?: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: string;
  content: string;
  user: {
    id: string;
    displayName: string;
    photoURL?: string;
  };
  createdAt: string;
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

export default function EventDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { profile } = useAuthStore();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    if (id && typeof id === 'string') {
      loadEvent(id);
      loadComments(id);
    }
  }, [id]);

  const loadEvent = async (eventId: string) => {
    try {
      setIsLoading(true);
      const data = await api.getEventById(eventId);
      setEvent(data);
    } catch (error) {
      console.error('Ошибка загрузки события:', error);
      alert('Не удалось загрузить событие');
    } finally {
      setIsLoading(false);
    }
  };

  const loadComments = async (eventId: string) => {
    try {
      setIsLoadingComments(true);
      const data = await api.getComments(eventId);
      setComments(data);
    } catch (error) {
      console.error('Ошибка загрузки комментариев:', error);
    } finally {
      setIsLoadingComments(false);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !id) return;

    try {
      setIsSubmittingComment(true);
      await api.createComment({
        eventId: id,
        content: commentText.trim(),
      });
      setCommentText('');
      loadComments(id as string);
    } catch (error) {
      console.error('Ошибка отправки комментария:', error);
      alert('Не удалось отправить комментарий');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!event || !confirm('Вы уверены, что хотите удалить это событие?')) return;

    try {
      await api.deleteEvent(event.id);
      router.push('/');
    } catch (error) {
      console.error('Ошибка удаления события:', error);
      alert('Не удалось удалить событие');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm('Удалить комментарий?')) return;

    try {
      await api.deleteComment(commentId);
      loadComments(id as string);
    } catch (error) {
      console.error('Ошибка удаления комментария:', error);
      alert('Не удалось удалить комментарий');
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="container py-8 flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      </Layout>
    );
  }

  if (!event) {
    return (
      <Layout>
        <div className="container py-8 text-center">
          <p className="text-gray-500">Событие не найдено</p>
          <button onClick={() => router.push('/')} className="btn btn-primary mt-4">
            На главную
          </button>
        </div>
      </Layout>
    );
  }

  const isOwner = profile?.id === event.creator.id;

  return (
    <Layout>
      <div className="container py-8 max-w-4xl">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Назад
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {event.imageUrl && (
            <img
              src={event.imageUrl}
              alt={event.title}
              className="w-full h-64 object-cover"
            />
          )}

          <div className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full ${typeColors[event.type]}`}>
                    {typeLabels[event.type]}
                  </span>
                </div>
              </div>
              
              {isOwner && (
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => router.push(`/events/edit/${event.id}`)}
                    className="btn btn-secondary p-2"
                    title="Редактировать"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleDeleteEvent}
                    className="btn bg-red-600 text-white hover:bg-red-700 p-2"
                    title="Удалить"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 mb-6 text-gray-600">
              {event.creator.photoURL ? (
                <img
                  src={event.creator.photoURL}
                  alt={event.creator.displayName}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-gray-600 font-medium">
                    {event.creator.displayName.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <p className="font-medium text-gray-900">{event.creator.displayName}</p>
                <p className="text-sm text-gray-500">
                  {format(new Date(event.createdAt), 'd MMMM yyyy, HH:mm', { locale: ru })}
                </p>
              </div>
            </div>

            <div className="prose max-w-none mb-6">
              <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 mb-6">
              {event.eventDate && (
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Дата события</p>
                    <p className="font-medium">
                      {format(new Date(event.eventDate), 'd MMMM yyyy, HH:mm', { locale: ru })}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 text-gray-700">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Место</p>
                  <p className="font-medium">{event.address}</p>
                </div>
              </div>

              {event.maxParticipants && (
                <div className="flex items-center gap-3 text-gray-700">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Участники</p>
                    <p className="font-medium">
                      {event.participantsCount} / {event.maxParticipants}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {event.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full flex items-center gap-1"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Комментарии */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Комментарии ({comments.length})
          </h2>

          {profile && (
            <form onSubmit={handleSubmitComment} className="mb-6">
              <textarea
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder="Написать комментарий..."
                className="input min-h-[100px] resize-none"
                disabled={isSubmittingComment}
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={isSubmittingComment || !commentText.trim()}
                  className="btn btn-primary"
                >
                  {isSubmittingComment ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    'Отправить'
                  )}
                </button>
              </div>
            </form>
          )}

          {isLoadingComments ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
            </div>
          ) : comments.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Комментариев пока нет</p>
          ) : (
            <div className="space-y-4">
              {comments.map(comment => {
                if (!comment.user) return null;
                
                return (
                  <div key={comment.id} className="border-b border-gray-200 pb-4 last:border-0">
                    <div className="flex items-start gap-3">
                      {comment.user.photoURL ? (
                        <img
                          src={comment.user.photoURL}
                          alt={comment.user.displayName}
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-gray-600 text-sm font-medium">
                            {comment.user.displayName?.charAt(0).toUpperCase() || '?'}
                          </span>
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{comment.user.displayName}</p>
                            <p className="text-sm text-gray-500">
                              {format(new Date(comment.createdAt), 'd MMMM yyyy, HH:mm', { locale: ru })}
                            </p>
                          </div>
                          {profile?.id === comment.user.id && (
                            <button
                              onClick={() => handleDeleteComment(comment.id)}
                              className="text-red-600 hover:text-red-700 p-1"
                              title="Удалить"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-gray-700 mt-2 whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
