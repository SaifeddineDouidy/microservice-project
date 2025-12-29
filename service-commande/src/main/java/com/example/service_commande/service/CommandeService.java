package com.example.service_commande.service;

import com.example.service_commande.dto.ArticleLigneCommandeDto;
import com.example.service_commande.dto.CatalogueReponse;
import com.example.service_commande.dto.CommandeRequest;
import com.example.service_commande.dto.ProduitResponse;
import com.example.service_commande.model.ArticleLigneCommande;
import com.example.service_commande.model.Commande;
import com.example.service_commande.repository.CommandeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.kafka.core.KafkaTemplate;
import com.example.service_commande.event.CommandeEtablieEvent;
import java.util.Optional;
import java.math.BigDecimal;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class CommandeService {

        private final CommandeRepository commandeRepository;
        private final WebClient webClient;
        private final KafkaTemplate<String, CommandeEtablieEvent> kafkaTemplate;

        public void etablirCommande(CommandeRequest commandeRequest) {
                Commande commande = new Commande();
                commande.setNumCommande(UUID.randomUUID().toString());

                List<ArticleLigneCommande> articleLigneCommande = commandeRequest
                                .getArticleLigneCommandeDtoList()
                                .stream()
                                .map(dto -> {
                                    // Fetch product details from service-produit
                                    ProduitResponse produitResponse = webClient.get()
                                            .uri("http://service-produit/api/produits/{id}", dto.getSkucode())
                                            .retrieve()
                                            .bodyToMono(ProduitResponse.class)
                                            .block(); // Blocking call for simplicity; consider async for production

                                    if (produitResponse == null || produitResponse.getPrix() == null) {
                                        throw new IllegalArgumentException("Produit non trouvé ou prix non disponible pour le SKU: " + dto.getSkucode());
                                    }
                                    return mapDto(dto, produitResponse.getPrix());
                                })
                                .toList();

                commande.setArticleLigneCommande(articleLigneCommande);

                List<String> skuCodes = commande.getArticleLigneCommande()
                                .stream()
                                .map(ArticleLigneCommande::getSkucode)
                                .toList();

                CatalogueReponse[] catalogueReponsesArray = webClient.get()
                                .uri("http://localhost:8082/api/catalogue",
                                                uriBuilder -> uriBuilder.queryParam("skuCode", skuCodes).build())
                                .retrieve()
                                .bodyToMono(CatalogueReponse[].class)
                                .block();

                boolean tousProduitEnStock = Arrays.stream(catalogueReponsesArray)
                                .allMatch(CatalogueReponse::getEstEnStock);

                if (tousProduitEnStock) {
                        commandeRepository.save(commande);

                        // Map product details for email notification
                        List<CommandeEtablieEvent.ProductDetail> produits = commande.getArticleLigneCommande()
                                        .stream()
                                        .map(a -> new CommandeEtablieEvent.ProductDetail(
                                                        a.getSkucode(),
                                                        a.getQuantite(),
                                                        a.getPrix()))
                                        .toList();

                        CommandeEtablieEvent event = new CommandeEtablieEvent(
                                        commande.getNumCommande(),
                                        commandeRequest.getNom(),
                                        commandeRequest.getPrenom(),
                                        commandeRequest.getEmail(),
                                        produits);

                        kafkaTemplate.send("commande_etablie", event);
                } else {
                        throw new IllegalArgumentException("Produit n'existe pas en stocke");
                }
        }

        private ArticleLigneCommande mapDto(ArticleLigneCommandeDto dto, Double prixFromProduitService) {
                ArticleLigneCommande a = new ArticleLigneCommande();
                a.setId(dto.getId()); // Use the authoritative price from service-produit
                a.setPrix(BigDecimal.valueOf(prixFromProduitService));
                a.setSkucode(dto.getSkucode());
                a.setQuantite(dto.getQuantite());
                return a;
        }
}