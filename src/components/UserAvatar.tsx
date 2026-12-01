import { useUserFrame } from '../store/accessories';
import type { User } from '../types';
import { Avatar, type AvatarSize } from './Avatar';

type Props = {
  user: User | undefined;
  name?: string;
  size?: AvatarSize;
  bordered?: boolean;
};

export function UserAvatar({ user, name, size, bordered }: Props) {
  const frame = useUserFrame(user);
  return (
    <Avatar uri={user?.avatarUri ?? ''} name={name ?? user?.name ?? 'Usuário'} size={size} bordered={bordered} frame={frame} />
  );
}
