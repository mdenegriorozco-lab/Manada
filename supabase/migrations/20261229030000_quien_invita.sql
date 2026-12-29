-- La invitación dice quién invita y usa el color de la mascota. Solo con un link vigente.
-- Cambia lo que devuelve la función, así que se crea otra vez con los mismos permisos.
drop function public.preview_invitation(text);

create function public.preview_invitation(p_token text)
returns table (
  pet_name text, pet_photo_path text, role public.member_role, expires_at timestamptz,
  invited_by text, collar_color text
)
language sql stable security definer set search_path = '' as $$
  select p.name, p.photo_path, i.role, i.expires_at,
         coalesce(btrim(f.display_name), ''), p.collar_color
  from public.pet_invitations i
  join public.pets p on p.id = i.pet_id
  left join public.profiles f on f.id = i.created_by
  where i.token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex')
    and i.accepted_at is null and i.revoked_at is null and i.expires_at > now()
$$;

revoke execute on function public.preview_invitation(text) from public;
-- El invitado ve la mascota antes de crear su cuenta.
grant execute on function public.preview_invitation(text) to anon, authenticated;
