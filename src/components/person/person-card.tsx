import type { Person } from "@/tmdb/models"

import { MediaTile } from "@/components/media/media-tile"

export const PersonCard: React.FC<Person> = ({
	id,
	name,
	profile_path,
	known_for_department,
}) => {
	return (
		<MediaTile
			href={`/person/${id}`}
			image={profile_path}
			title={name}
			meta={known_for_department}
		/>
	)
}
