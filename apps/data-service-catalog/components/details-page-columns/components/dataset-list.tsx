import { Link, List } from "@digdir/designsystemet-react";
import { getTranslateText } from "@catalog-frontend/utils";
import { useSearchDatasetsByUri } from "@catalog-frontend/ui";

type Props = {
  datasetURIs: string[] | undefined;
  searchEnv: string;
  fdkBaseURI: string;
  language: string;
};

export const DatasetList = ({
  datasetURIs,
  searchEnv,
  fdkBaseURI,
  language,
}: Props) => {
  const { data: datasets } = useSearchDatasetsByUri(
    searchEnv,
    datasetURIs || [],
  );

  const matchDataset = (uri: string) => datasets?.find((s) => s.uri === uri);

  return (
    <List.Unordered
      style={{
        listStyle: "none",
        paddingLeft: 0,
      }}
    >
      {datasetURIs?.map((uri, index) => {
        if (!uri) return null;
        const match = matchDataset(uri);
        const label = getTranslateText(match?.title, language) || uri;
        return (
          <List.Item key={`dataset-${index}`}>
            <Link href={match ? `${fdkBaseURI}/datasets/${match.id}` : uri}>
              {label}
            </Link>
          </List.Item>
        );
      })}
    </List.Unordered>
  );
};
