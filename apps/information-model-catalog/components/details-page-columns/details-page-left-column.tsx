"use client";

import {
  InformationModel,
  ReferenceDataCode,
  Search,
} from "@catalog-frontend/types";
import {
  InfoCard,
  useSearchConceptsByUri,
  useSearchFileTypeByUri,
  useSearchInformationModelsByUri,
  useSearchLanguageByUri,
} from "@catalog-frontend/ui";
import {
  capitalizeFirstLetter,
  formatDateToDDMMYYYY,
  localization,
  getTranslateText,
  validUUID,
} from "@catalog-frontend/utils";
import { compact, isEmpty } from "lodash";
import { Link, Paragraph, Table } from "@digdir/designsystemet-react";
import { useMemo } from "react";
import { useSearchEnheterByOrgNmbs } from "../../hooks/useEnhetsregister";
import relations from "../information-model-form/utils/relations.json";
import styles from "./details-columns.module.css";

type Props = {
  informationModel: InformationModel;
  language: string;
  searchEnv: string;
  fdkBaseUri: string;
};

export const LeftColumn = ({
  informationModel,
  language,
  searchEnv,
  fdkBaseUri,
}: Props) => {
  const { content } = informationModel;
  const { data: creatorEnheter } = useSearchEnheterByOrgNmbs(
    content.creator ? [content.creator] : [],
  );
  const creatorName =
    creatorEnheter?.find(
      (enhet) => enhet.organisasjonsnummer === content.creator,
    )?.navn ?? content.creator;

  const { data: concepts } = useSearchConceptsByUri(
    searchEnv,
    content.subjects ?? [],
  );

  const relationUris = useMemo(
    () =>
      content.relations
        ?.map((relation) => relation?.source)
        .filter((uri): uri is string => Boolean(uri)) ?? [],
    [content.relations],
  );

  const { data: relatedInformationModels } = useSearchInformationModelsByUri(
    searchEnv,
    relationUris,
  );

  const hasFormatLanguageUris = useMemo(
    () =>
      content.hasFormat
        ?.map((document) => document?.language)
        .filter((uri): uri is string => Boolean(uri)) ?? [],
    [content.hasFormat],
  );

  const hasFormatFormatUris = useMemo(
    () =>
      content.hasFormat
        ?.map((document) => document?.format)
        .filter((uri): uri is string => Boolean(uri)) ?? [],
    [content.hasFormat],
  );

  const { data: hasFormatLanguages } = useSearchLanguageByUri(
    hasFormatLanguageUris,
  );
  const { data: hasFormatFormats } =
    useSearchFileTypeByUri(hasFormatFormatUris);

  const hasFormatDocuments = useMemo(
    () => compact(content.hasFormat),
    [content.hasFormat],
  );

  const resolveReferenceDataLabel = (
    uri: string | null | undefined,
    items: ReferenceDataCode[] | undefined,
  ) => {
    if (!uri) return undefined;
    const match = items?.find((item) => item.uri === uri);
    if (!match?.label) {
      return uri;
    }
    return capitalizeFirstLetter(
      getTranslateText(match.label, language),
      false,
    );
  };

  const getDataNorgeUri = (
    id: string | undefined,
    resourceType: Search.ResourceType,
  ) => {
    if (!id) {
      return undefined;
    }
    return validUUID(id) ? `${fdkBaseUri}/${resourceType}/${id}` : undefined;
  };

  const getRelationTypeLabel = (typeUri: string | undefined) => {
    const match = relations.find((rel) => rel.uri === typeUri);
    return match?.label ? getTranslateText(match.label, language) : typeUri;
  };

  return (
    <InfoCard data-testid="information-model-left-column">
      {!isEmpty(content.title) && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.title}
          data-testid="information-model-title"
        >
          <Paragraph>{getTranslateText(content.title, language)}</Paragraph>
        </InfoCard.Item>
      )}
      {!isEmpty(content.description) && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.description}
          data-testid="information-model-description"
        >
          <Paragraph>
            {getTranslateText(content.description, language)}
          </Paragraph>
        </InfoCard.Item>
      )}
      {!isEmpty(content.creator) && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.creator}
          data-testid="information-model-creator"
        >
          <Paragraph>{creatorName}</Paragraph>
        </InfoCard.Item>
      )}
      {!isEmpty(content.subjects) && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.subjects}
          data-testid="information-model-subjects"
        >
          <Table data-size="sm" className={styles.table}>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>
                  {localization.informationModelForm.fieldLabel.subjects}
                </Table.HeaderCell>
                <Table.HeaderCell>{localization.publisher}</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {content.subjects?.map((subjectUri) => {
                const match = concepts?.find((item) => item.uri === subjectUri);
                const href =
                  getDataNorgeUri(match?.id, "concepts") ?? subjectUri;
                const label =
                  getTranslateText(match?.title, language) || subjectUri;
                return (
                  <Table.Row key={subjectUri}>
                    <Table.Cell>
                      {href ? <Link href={href}>{label}</Link> : label}
                    </Table.Cell>
                    <Table.Cell>
                      {getTranslateText(
                        match?.organization?.prefLabel,
                        language,
                      )}
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </InfoCard.Item>
      )}
      {content.relations && compact(content.relations).length > 0 && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.relations}
          data-testid="information-model-relations"
        >
          <Table data-size="sm" className={styles.table}>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>
                  {localization.informationModelForm.fieldLabel.relationType}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {
                    localization.informationModelForm.fieldLabel
                      .informationModel
                  }
                </Table.HeaderCell>
                <Table.HeaderCell>{localization.publisher}</Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {content.relations.map((relation, index) => {
                const match = relatedInformationModels?.find(
                  (item) => item?.uri === relation?.source,
                );
                const href =
                  getDataNorgeUri(match?.id, "information-models") ??
                  relation?.source;
                const label =
                  getTranslateText(match?.title, language) || relation?.source;
                return (
                  <Table.Row key={`relations-${index}`}>
                    <Table.Cell>
                      {getRelationTypeLabel(relation?.type)}
                    </Table.Cell>
                    <Table.Cell>
                      {href ? <Link href={href}>{label}</Link> : label}
                    </Table.Cell>
                    <Table.Cell>
                      {getTranslateText(
                        match?.organization?.prefLabel,
                        language,
                      )}
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table>
        </InfoCard.Item>
      )}
      {hasFormatDocuments.length > 0 && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.hasFormat}
          data-testid="information-model-has-format"
        >
          <Table data-size="sm" className={styles.table}>
            <Table.Head>
              <Table.Row>
                <Table.HeaderCell>
                  {localization.informationModelForm.fieldLabel.hasFormatTitle}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {
                    localization.informationModelForm.fieldLabel
                      .hasFormatLanguage
                  }
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {localization.informationModelForm.fieldLabel.hasFormatFormat}
                </Table.HeaderCell>
                <Table.HeaderCell>
                  {
                    localization.informationModelForm.fieldLabel
                      .hasFormatSeeAlso
                  }
                </Table.HeaderCell>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {hasFormatDocuments.map((document, index) => (
                <Table.Row key={`hasFormat-${index}`}>
                  <Table.Cell>
                    {getTranslateText(document?.title, language) || "—"}
                  </Table.Cell>
                  <Table.Cell>
                    {resolveReferenceDataLabel(
                      document?.language,
                      hasFormatLanguages,
                    ) || "—"}
                  </Table.Cell>
                  <Table.Cell>
                    {resolveReferenceDataLabel(
                      document?.format,
                      hasFormatFormats,
                    ) || "—"}
                  </Table.Cell>
                  <Table.Cell className={styles.urlCell}>
                    {document?.seeAlso ? (
                      <Link
                        className={styles.urlLink}
                        href={document.seeAlso}
                        title={document.seeAlso}
                      >
                        {document.seeAlso}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </InfoCard.Item>
      )}
      {!isEmpty(content.homepage) && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.homepage}
          data-testid="information-model-homepage"
        >
          <Paragraph>
            <Link href={content.homepage ?? undefined}>{content.homepage}</Link>
          </Paragraph>
        </InfoCard.Item>
      )}
      {informationModel.version.number && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.version}
          data-testid="information-model-version"
        >
          <Paragraph>{informationModel.version.number}</Paragraph>
        </InfoCard.Item>
      )}
      {content.issued && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.issued}
          data-testid="information-model-issued"
        >
          <Paragraph>{formatDateToDDMMYYYY(content.issued)}</Paragraph>
        </InfoCard.Item>
      )}
      {content.modified && (
        <InfoCard.Item
          title={localization.informationModelForm.fieldLabel.modified}
          data-testid="information-model-modified"
        >
          <Paragraph>{formatDateToDDMMYYYY(content.modified)}</Paragraph>
        </InfoCard.Item>
      )}
    </InfoCard>
  );
};
